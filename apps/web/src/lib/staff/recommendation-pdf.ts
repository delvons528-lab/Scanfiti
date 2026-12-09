export interface RecommendationPdfContent {
  caseId: string;
  requestId: string;
  modality: string;
  protocol: string;
  contrastRequired: boolean;
  urgency: string;
  preparation: string;
  referralRequired: boolean;
  clinicianName: string;
  clinicianLicenseNumber: string;
  signedAt: Date;
  contentSignature: string;
  verificationToken: string;
}

function safeText(value: string): string {
  return Array.from(value.replace(/[\r\n\t]+/g, " "))
    .map((character) => character.charCodeAt(0) >= 32 && character.charCodeAt(0) <= 255 ? character : "?")
    .join("")
    .replaceAll("\\", "\\\\")
    .replaceAll("(", "\\(")
    .replaceAll(")", "\\)");
}

function wrap(value: string, limit = 84): string[] {
  const words = value.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    if (word.length > limit) {
      if (line) { lines.push(line); line = ""; }
      for (let offset = 0; offset < word.length; offset += limit) lines.push(word.slice(offset, offset + limit));
      continue;
    }
    const next = line ? `${line} ${word}` : word;
    if (next.length > limit && line) { lines.push(line); line = word; }
    else line = next;
  }
  if (line) lines.push(line);
  return lines.length ? lines : [""];
}

export function makeRecommendationPdf(content: RecommendationPdfContent): Uint8Array {
  const lines = [
    "SCANFITI IMAGING RECOMMENDATION",
    "",
    `Recommendation reference: ${content.requestId}`,
    `Case reference: ${content.caseId}`,
    `Signed: ${content.signedAt.toISOString()}`,
    "",
    `Modality: ${content.modality}`,
    `Protocol: ${content.protocol}`,
    `Contrast required: ${content.contrastRequired ? "Yes" : "No"}`,
    `Urgency: ${content.urgency}`,
    `Referral required: ${content.referralRequired ? "Yes" : "No"}`,
    "",
    "Preparation instructions:",
    ...(content.preparation ? wrap(content.preparation) : ["No additional preparation instructions recorded."]),
    "",
    `Signed by: ${content.clinicianName}`,
    `Clinician licence: ${content.clinicianLicenseNumber}`,
    `Verification code: ${content.verificationToken}`,
    "HMAC-SHA256 content signature:",
    ...wrap(content.contentSignature, 72),
    "",
    "A qualified clinician must confirm this recommendation and local imaging-centre instructions.",
  ].flatMap((line) => wrap(line));
  const pageLines: string[][] = [];
  for (let index = 0; index < lines.length; index += 48) pageLines.push(lines.slice(index, index + 48));
  const objects: string[] = ["<< /Type /Catalog /Pages 2 0 R >>", "", "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>", "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>"];
  const pageRefs: string[] = [];
  for (const page of pageLines) {
    const pageId = objects.length + 1;
    const contentId = pageId + 1;
    pageRefs.push(`${pageId} 0 R`);
    const stream = page.map((line, index) => `BT /${index === 0 && pageLines.indexOf(page) === 0 ? "F2" : "F1"} ${index === 0 && pageLines.indexOf(page) === 0 ? 14 : 9} Tf 48 ${790 - index * 15} Td (${safeText(line)}) Tj ET`).join("\n");
    objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>`);
    objects.push(`<< /Length ${new TextEncoder().encode(stream).length} >>\nstream\n${stream}\nendstream`);
  }
  objects[1] = `<< /Type /Pages /Kids [${pageRefs.join(" ")}] /Count ${pageRefs.length} >>`;
  let document = "%PDF-1.4\n% Scanfiti signed recommendation\n";
  const offsets = [0];
  for (let index = 0; index < objects.length; index += 1) {
    offsets.push(new TextEncoder().encode(document).length);
    document += `${index + 1} 0 obj\n${objects[index]}\nendobj\n`;
  }
  const xrefOffset = new TextEncoder().encode(document).length;
  document += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets.slice(1)) document += `${String(offset).padStart(10, "0")} 00000 n \n`;
  document += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return new TextEncoder().encode(document);
}
