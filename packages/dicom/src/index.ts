import { createHmac } from "node:crypto";
import dcmjsRuntime from "dcmjs";

interface DicomElement {
  vr?: string;
  Value?: unknown;
  _rawValue?: unknown;
}
type DicomDataset = Record<string, unknown>;
interface DicomFile {
  meta: DicomDataset;
  dict: DicomDataset;
  upsertTag(tag: string, vr: string, values: unknown[]): void;
  write(): ArrayBuffer | Uint8Array;
}
interface DcmjsApi {
  data: {
    DicomMessage: { readFile(buffer: ArrayBuffer): DicomFile };
    DicomMetaDictionary: { entryForName(name: string): { tag: string } | undefined };
  };
  anonymizer: {
    cleanTags(dataset: DicomDataset, replacements?: Record<string, string>, tags?: string[]): void;
    getTagsNameToEmpty(): string[];
  };
}
const dcmjs = dcmjsRuntime as unknown as DcmjsApi;

const dicomMagic = new Uint8Array([0x44, 0x49, 0x43, 0x4d]);
const privateDataGroups = (tag: string) => /^[0-9a-f]{8}$/i.test(tag) && (Number.parseInt(tag.slice(0, 4), 16) & 1) === 1;
const preservedClassUidTags = new Set(["00020002", "00020010", "00020012", "00080016", "0008010C", "00080117", "00081150", "0040DB0C", "0040DB0D"]);

export class DicomDeidentificationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DicomDeidentificationError";
  }
}

export function hasDicomPart10Magic(bytes: Uint8Array): boolean {
  return bytes.length >= 132 && dicomMagic.every((value, index) => bytes[128 + index] === value);
}

function getDeidentificationKey(): Buffer {
  const configured = process.env.DICOM_DEIDENTIFICATION_KEY;
  if (!configured) throw new Error("DICOM de-identification is not configured.");
  const key = Buffer.from(configured, "base64");
  if (key.length < 32) throw new Error("DICOM_DEIDENTIFICATION_KEY must contain at least 32 random bytes encoded as base64.");
  return key;
}

function tagNumber(name: string): string | null {
  const entry = dcmjs.data.DicomMetaDictionary.entryForName(name);
  return entry ? entry.tag.replace(/[(),]/g, "").toUpperCase() : null;
}

function valuesOf(element: DicomElement | undefined): unknown[] {
  if (!element || element.Value === undefined || element.Value === null) return [];
  return Array.isArray(element.Value) ? element.Value : [element.Value];
}

function textValue(value: unknown): string | null {
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "Alphabetic" in value && typeof value.Alphabetic === "string") return value.Alphabetic;
  return null;
}

function remapUid(value: string, caseId: string, key: Buffer): string {
  const digest = createHmac("sha256", key).update(caseId).update("\0").update(value).digest("hex").slice(0, 32);
  return `2.25.${BigInt(`0x${digest}`).toString(10)}`;
}

function rewriteDataset(dataset: DicomDataset, caseId: string, key: Buffer): void {
  for (const [tag, raw] of Object.entries(dataset)) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) continue;
    const element = raw as DicomElement;
    if (element.vr === "SQ" && Array.isArray(element.Value)) {
      for (const item of element.Value) {
        if (item && typeof item === "object" && !Array.isArray(item)) rewriteDataset(item as DicomDataset, caseId, key);
      }
    }
    if (element.vr === "UI" && !preservedClassUidTags.has(tag.toUpperCase())) {
      const values = valuesOf(element);
      element.Value = values.map((item) => typeof item === "string" ? remapUid(item, caseId, key) : item);
      delete element._rawValue;
    } else if (element.vr === "PN" && tag.toUpperCase() !== "00100010") {
      element.Value = [];
      delete element._rawValue;
    }
    if (privateDataGroups(tag)) delete dataset[tag];
  }
}

function cleanStandardTags(dataset: DicomDataset, patientId: string): void {
  const cleanTagNames = dcmjs.anonymizer.getTagsNameToEmpty();
  dcmjs.anonymizer.cleanTags(dataset, { "00100010": "ANONYMIZED^PATIENT", "00100020": patientId }, cleanTagNames);
  for (const name of cleanTagNames) {
    const number = tagNumber(name);
    if (number && dataset[number] && typeof dataset[number] === "object") delete (dataset[number] as DicomElement)._rawValue;
  }
  for (const [tag, raw] of Object.entries(dataset)) {
    if (raw && typeof raw === "object" && !Array.isArray(raw)) {
      const element = raw as DicomElement;
      if (element.vr === "SQ" && Array.isArray(element.Value)) {
        for (const item of element.Value) if (item && typeof item === "object" && !Array.isArray(item)) cleanStandardTags(item as DicomDataset, patientId);
      }
      if (privateDataGroups(tag)) delete dataset[tag];
    }
  }
}

function bytesFrom(value: ArrayBuffer | Uint8Array): Buffer {
  return value instanceof ArrayBuffer ? Buffer.from(value) : Buffer.from(value.buffer, value.byteOffset, value.byteLength);
}

function verifyNoPrivateTags(dataset: DicomDataset): boolean {
  for (const [tag, raw] of Object.entries(dataset)) {
    if (privateDataGroups(tag)) return false;
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) continue;
    const element = raw as DicomElement;
    if (element.vr === "SQ" && Array.isArray(element.Value)) {
      for (const item of element.Value) if (item && typeof item === "object" && !Array.isArray(item) && !verifyNoPrivateTags(item as DicomDataset)) return false;
    }
  }
  return true;
}

function hasUnsafeGraphicContent(dataset: DicomDataset): boolean {
  for (const [tag, raw] of Object.entries(dataset)) {
    if (/^[0-9a-f]{8}$/i.test(tag)) {
      const group = Number.parseInt(tag.slice(0, 4), 16);
      if ((group >= 0x6000 && group <= 0x60fe && group % 2 === 0) || tag.toUpperCase() === "00700001" || tag.toUpperCase() === "00420011") return true;
    }
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) continue;
    const element = raw as DicomElement;
    if (element.vr === "SQ" && Array.isArray(element.Value)) {
      for (const item of element.Value) if (item && typeof item === "object" && !Array.isArray(item) && hasUnsafeGraphicContent(item as DicomDataset)) return true;
    }
  }
  return false;
}

export function deidentifyDicom(source: Uint8Array, caseId: string): Buffer {
  if (!hasDicomPart10Magic(source)) throw new DicomDeidentificationError("DICOM Part 10 signature is missing.");
  const key = getDeidentificationKey();
  const sourceBuffer = Buffer.from(source);
  const exactBuffer = sourceBuffer.buffer.slice(sourceBuffer.byteOffset, sourceBuffer.byteOffset + sourceBuffer.byteLength) as ArrayBuffer;
  let parsed: DicomFile;
  try { parsed = dcmjs.data.DicomMessage.readFile(exactBuffer); }
  catch { throw new DicomDeidentificationError("DICOM file could not be parsed."); }
  const burnedInAnnotation = valuesOf(parsed.dict["00280301"] as DicomElement | undefined)[0];
  if (burnedInAnnotation !== "NO") throw new DicomDeidentificationError("DICOM pixel annotation is not confirmed free of identifying text.");
  if (hasUnsafeGraphicContent(parsed.dict)) throw new DicomDeidentificationError("DICOM overlay or encapsulated document content requires a separate de-identification review.");
  const originalSopInstanceUid = valuesOf(parsed.dict["00080018"] as DicomElement | undefined)[0];
  rewriteDataset(parsed.dict, caseId, key);
  rewriteDataset(parsed.meta, caseId, key);
  const pseudonym = `CASE-${createHmac("sha256", key).update(caseId).digest("hex").slice(0, 24)}`;
  cleanStandardTags(parsed.dict, pseudonym);
  cleanStandardTags(parsed.meta, pseudonym);
  parsed.upsertTag("00280301", "CS", ["NO"]);
  parsed.upsertTag("00120062", "CS", ["YES"]);
  parsed.upsertTag("00120063", "LO", ["Basic Application Confidentiality Profile; dcmjs 1.1"]);

  const output = bytesFrom(parsed.write());
  if (!hasDicomPart10Magic(output)) throw new DicomDeidentificationError("DICOM rewrite failed validation.");
  const checkedBuffer = output.buffer.slice(output.byteOffset, output.byteOffset + output.byteLength) as ArrayBuffer;
  let checked: DicomFile;
  try { checked = dcmjs.data.DicomMessage.readFile(checkedBuffer); }
  catch { throw new DicomDeidentificationError("De-identified DICOM could not be parsed for validation."); }
  if (!verifyNoPrivateTags(checked.dict) || !verifyNoPrivateTags(checked.meta)) throw new DicomDeidentificationError("Private DICOM attributes remain after de-identification.");
  const cleanedPatientName = textValue(valuesOf(checked.dict["00100010"] as DicomElement | undefined)[0]);
  const cleanedPatientId = textValue(valuesOf(checked.dict["00100020"] as DicomElement | undefined)[0]);
  const cleanedSopInstanceUid = valuesOf(checked.dict["00080018"] as DicomElement | undefined)[0];
  if (cleanedPatientName !== "ANONYMIZED^PATIENT" || cleanedPatientId !== pseudonym) throw new DicomDeidentificationError("Patient identity attributes were not safely removed.");
  if (typeof originalSopInstanceUid === "string" && cleanedSopInstanceUid === originalSopInstanceUid) throw new DicomDeidentificationError("SOP instance UID was not replaced.");
  return output;
}
