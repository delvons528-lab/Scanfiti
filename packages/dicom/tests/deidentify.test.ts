import { afterEach, describe, expect, it } from "vitest";
import { deidentifyDicom, hasDicomPart10Magic } from "../src/index";

function element(group: number, id: number, vr: string, originalValue: Buffer): Buffer {
  const value = Buffer.from(originalValue);
  const padded = value.length % 2 === 0 ? value : Buffer.concat([value, Buffer.from(vr === "UI" || vr === "OB" ? [0] : [0x20])]);
  const longValueHeader = ["OB", "OD", "OF", "OL", "OV", "OW", "SQ", "UC", "UR", "UT", "UN"].includes(vr);
  const header = Buffer.alloc(longValueHeader ? 12 : 8);
  header.writeUInt16LE(group, 0);
  header.writeUInt16LE(id, 2);
  header.write(vr, 4, 2, "ascii");
  if (longValueHeader) header.writeUInt32LE(padded.length, 8);
  else header.writeUInt16LE(padded.length, 6);
  return Buffer.concat([header, padded]);
}

function textTag(group: number, id: number, vr: string, value: string): Buffer {
  return element(group, id, vr, Buffer.from(value, "ascii"));
}

function makeDicomFixture(): Uint8Array {
  const metaRemainder = Buffer.concat([
    element(0x0002, 0x0001, "OB", Buffer.from([0, 1])),
    textTag(0x0002, 0x0002, "UI", "1.2.840.10008.5.1.4.1.1.2"),
    textTag(0x0002, 0x0003, "UI", "1.2.3.4.5.6.7"),
    textTag(0x0002, 0x0010, "UI", "1.2.840.10008.1.2.1"),
    textTag(0x0002, 0x0012, "UI", "1.2.3.4.5.8"),
  ]);
  const groupLength = Buffer.alloc(12);
  groupLength.writeUInt16LE(0x0002, 0);
  groupLength.writeUInt16LE(0x0000, 2);
  groupLength.write("UL", 4, 2, "ascii");
  groupLength.writeUInt16LE(4, 6);
  groupLength.writeUInt32LE(metaRemainder.length, 8);
  const data = Buffer.concat([
    textTag(0x0008, 0x0016, "UI", "1.2.840.10008.5.1.4.1.1.2"),
    textTag(0x0008, 0x0018, "UI", "1.2.3.4.5.6.7"),
    textTag(0x0010, 0x0010, "PN", "John^Doe"),
    textTag(0x0010, 0x0020, "LO", "patient-id"),
    textTag(0x0028, 0x0301, "CS", "NO"),
    textTag(0x0019, 0x0010, "LO", "PRIVATE-IDENTIFIER"),
  ]);
  const preamble = Buffer.alloc(128);
  return Buffer.concat([preamble, Buffer.from("DICM"), groupLength, metaRemainder, data]);
}

describe("DICOM de-identification", () => {
  const previousKey = process.env.DICOM_DEIDENTIFICATION_KEY;
  afterEach(() => {
    if (previousKey === undefined) delete process.env.DICOM_DEIDENTIFICATION_KEY;
    else process.env.DICOM_DEIDENTIFICATION_KEY = previousKey;
  });

  it("checks the Part 10 magic bytes", () => {
    const file = makeDicomFixture();
    expect(hasDicomPart10Magic(file)).toBe(true);
    expect(hasDicomPart10Magic(file.subarray(0, 131))).toBe(false);
    file[131] = 0;
    expect(hasDicomPart10Magic(file)).toBe(false);
  });

  it("removes identity fields and private attributes before writing a clean copy", () => {
    process.env.DICOM_DEIDENTIFICATION_KEY = Buffer.alloc(32, 19).toString("base64");
    const clean = deidentifyDicom(makeDicomFixture(), "11111111-1111-4111-8111-111111111111");
    const output = Buffer.from(clean).toString("latin1");
    expect(hasDicomPart10Magic(clean)).toBe(true);
    expect(output).not.toContain("John^Doe");
    expect(output).not.toContain("patient-id");
    expect(output).not.toContain("PRIVATE-IDENTIFIER");
    expect(output).toContain("ANONYMIZED^PATIENT");
    expect(output).toContain("Basic Application Confidentiality Profile; dcmjs 1.1");
    expect(output).toContain("1.2.840.10008.5.1.4.1.1.2");
    expect(output).not.toContain("1.2.3.4.5.6.7");
  });
});
