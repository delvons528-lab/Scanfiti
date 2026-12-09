import type { AssessmentResult, SafetyFlag } from "@scanfiti/triage-engine";

const PAGE_WIDTH = 595;
const PAGE_HEIGHT = 842;
const LEFT = 52;
const RIGHT = 52;
const CONTENT_WIDTH = PAGE_WIDTH - LEFT - RIGHT;
const BODY_BOTTOM = 66;

const palette = {
  ink: [21, 62, 58] as const,
  inkSoft: [55, 77, 70] as const,
  accent: [190, 78, 52] as const,
  paper: [255, 253, 248] as const,
  muted: [92, 108, 99] as const,
  line: [215, 221, 211] as const,
  pale: [241, 244, 237] as const,
  amber: [250, 244, 223] as const,
  amberInk: [94, 73, 27] as const,
  red: [255, 239, 232] as const,
  redInk: [135, 45, 36] as const,
  blue: [233, 242, 246] as const,
  blueInk: [43, 79, 94] as const,
  white: [255, 255, 255] as const,
};

type RGB = readonly [number, number, number];
type Font = "F1" | "F2";

interface Layout {
  pages: string[][];
  commands: string[];
  y: number;
  pageNumber: number;
}

function ascii(value: string): string {
  return value.normalize("NFKD").replace(/[^\x20-\x7E]/g, "-");
}

function escapePdfText(value: string): string {
  return ascii(value).replaceAll("\\", "\\\\").replaceAll("(", "\\(").replaceAll(")", "\\)");
}

function color(value: RGB): string {
  return value.map((part) => (part / 255).toFixed(3)).join(" ");
}

function approximateWidth(value: string, fontSize: number, bold = false): number {
  return ascii(value).length * fontSize * (bold ? 0.55 : 0.51);
}

function wrapText(value: string, maxWidth: number, fontSize: number, bold = false): string[] {
  const words = ascii(value).split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && approximateWidth(candidate, fontSize, bold) > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function text(layout: Layout, value: string, x: number, y: number, size: number, fill: RGB, font: Font = "F1"): void {
  layout.commands.push(`BT /${font} ${size} Tf ${color(fill)} rg 1 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Tm (${escapePdfText(value)}) Tj ET`);
}

function rectangle(layout: Layout, x: number, y: number, width: number, height: number, fill: RGB): void {
  layout.commands.push(`${color(fill)} rg ${x.toFixed(2)} ${y.toFixed(2)} ${width.toFixed(2)} ${height.toFixed(2)} re f`);
}

function line(layout: Layout, x1: number, y1: number, x2: number, y2: number, stroke: RGB, width = 0.7): void {
  layout.commands.push(`${color(stroke)} RG ${width} w ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`);
}

function startPage(layout: Layout): void {
  if (layout.commands.length) layout.pages.push(layout.commands);
  layout.commands = [];
  layout.pageNumber += 1;
  rectangle(layout, 0, PAGE_HEIGHT - 7, PAGE_WIDTH, 7, palette.ink);
  if (layout.pageNumber > 1) {
    text(layout, "SCANFITI", LEFT, PAGE_HEIGHT - 32, 10, palette.ink, "F2");
    text(layout, "PATIENT ASSESSMENT SUMMARY", LEFT + 65, PAGE_HEIGHT - 32, 8, palette.muted, "F1");
    line(layout, LEFT, PAGE_HEIGHT - 44, PAGE_WIDTH - RIGHT, PAGE_HEIGHT - 44, palette.line);
    layout.y = PAGE_HEIGHT - 66;
  } else {
    layout.y = PAGE_HEIGHT - 178;
  }
}

function ensureSpace(layout: Layout, height: number): void {
  if (layout.y - height < BODY_BOTTOM) startPage(layout);
}

function paragraph(
  layout: Layout,
  value: string,
  options: { size?: number; color?: RGB; font?: Font; lineHeight?: number; indent?: number; maxWidth?: number } = {},
): number {
  const size = options.size ?? 9.5;
  const fill = options.color ?? palette.inkSoft;
  const font = options.font ?? "F1";
  const lineHeight = options.lineHeight ?? size * 1.45;
  const indent = options.indent ?? 0;
  const bold = font === "F2";
  const lines = wrapText(value, options.maxWidth ?? CONTENT_WIDTH - indent, size, bold);
  ensureSpace(layout, lines.length * lineHeight + 2);
  for (const lineText of lines) {
    layout.y -= lineHeight;
    text(layout, lineText, LEFT + indent, layout.y, size, fill, font);
  }
  return lines.length * lineHeight;
}

function sectionHeading(layout: Layout, title: string, kicker?: string): void {
  ensureSpace(layout, 38);
  layout.y -= 13;
  if (kicker) {
    text(layout, kicker.toUpperCase(), LEFT, layout.y + 13, 7.5, palette.accent, "F2");
  }
  text(layout, title, LEFT, layout.y - 2, 14, palette.ink, "F2");
  layout.y -= 12;
  line(layout, LEFT, layout.y, PAGE_WIDTH - RIGHT, layout.y, palette.line);
  layout.y -= 13;
}

function statusColors(status: AssessmentResult["status"]): { background: RGB; foreground: RGB; label: string } {
  if (status === "EMERGENCY") return { background: palette.red, foreground: palette.redInk, label: "URGENT ACTION" };
  if (status === "CLINICIAN_REVIEW") return { background: palette.amber, foreground: palette.amberInk, label: "CLINICIAN REVIEW" };
  if (status === "NO_SAFE_SUGGESTION") return { background: palette.blue, foreground: palette.blueInk, label: "NO EXAMINATION SUGGESTED" };
  return { background: palette.pale, foreground: palette.ink, label: "FOR CLINICIAN DISCUSSION" };
}

function examCard(layout: Layout, exam: AssessmentResult["options"][number]): void {
  const titleLines = wrapText(exam.examination, CONTENT_WIDTH - 34, 12, true);
  const reasonLines = wrapText(exam.reason, CONTENT_WIDTH - 34, 9, false);
  const height = 22 + titleLines.length * 15 + reasonLines.length * 13 + 12;
  ensureSpace(layout, height + 8);
  const bottom = layout.y - height;
  rectangle(layout, LEFT, bottom, CONTENT_WIDTH, height, palette.paper);
  rectangle(layout, LEFT, bottom, 3, height, palette.ink);
  const radiation = exam.usesIonizingRadiation ? "IONIZING RADIATION" : "NO IONIZING RADIATION";
  text(layout, `OPTION ${exam.rank}  |  ${exam.modality}  |  ${radiation}`, LEFT + 14, layout.y - 17, 7.5, palette.accent, "F2");
  let y = layout.y - 35;
  for (const title of titleLines) {
    text(layout, title, LEFT + 14, y, 12, palette.ink, "F2");
    y -= 15;
  }
  y -= 3;
  for (const reason of reasonLines) {
    text(layout, reason, LEFT + 14, y, 9, palette.inkSoft, "F1");
    y -= 13;
  }
  layout.y = bottom - 8;
}

function flagCard(layout: Layout, flag: SafetyFlag): void {
  const colors = flag.level === "BLOCK"
    ? { background: palette.red, foreground: palette.redInk }
    : flag.level === "REVIEW"
      ? { background: palette.amber, foreground: palette.amberInk }
      : { background: palette.blue, foreground: palette.blueInk };
  const title = `${flag.level}  |  ${flag.label}`;
  const detailLines = wrapText(flag.detail, CONTENT_WIDTH - 38, 9, false);
  const height = 28 + detailLines.length * 13;
  ensureSpace(layout, height + 7);
  const bottom = layout.y - height;
  rectangle(layout, LEFT, bottom, CONTENT_WIDTH, height, colors.background);
  text(layout, title, LEFT + 12, layout.y - 17, 8.5, colors.foreground, "F2");
  let y = layout.y - 33;
  for (const detail of detailLines) {
    text(layout, detail, LEFT + 12, y, 9, palette.inkSoft, "F1");
    y -= 13;
  }
  layout.y = bottom - 7;
}

function addFooter(layout: Layout, pageCount: number, reference: string): void {
  line(layout, LEFT, 53, PAGE_WIDTH - RIGHT, 53, palette.line);
  text(layout, "GENERAL EDUCATIONAL GUIDANCE - NOT A DIAGNOSIS OR SCAN ORDER", LEFT, 39, 7, palette.muted, "F2");
  text(layout, `REF ${ascii(reference).slice(0, 18)}`, PAGE_WIDTH - RIGHT - 130, 39, 7, palette.muted, "F1");
  text(layout, `PAGE ${layout.pageNumber} OF ${pageCount}`, PAGE_WIDTH - RIGHT - 75, 26, 7, palette.muted, "F1");
}

function makePdf(result: AssessmentResult, guestAssessmentId: string): Uint8Array {
  const layout: Layout = { pages: [], commands: [], y: 0, pageNumber: 0 };
  startPage(layout);

  rectangle(layout, 0, PAGE_HEIGHT - 158, PAGE_WIDTH, 151, palette.ink);
  text(layout, "SCANFITI", LEFT, PAGE_HEIGHT - 43, 12, palette.white, "F2");
  text(layout, "PATIENT SUPPORT", PAGE_WIDTH - RIGHT - 91, PAGE_HEIGHT - 42, 7.5, [202, 218, 207], "F2");
  text(layout, "Assessment summary", LEFT, PAGE_HEIGHT - 78, 23, palette.white, "F2");
  text(layout, "Provisional examination options for discussion with a clinician", LEFT, PAGE_HEIGHT - 98, 9, [218, 229, 218], "F1");
  const status = statusColors(result.status);
  rectangle(layout, LEFT, PAGE_HEIGHT - 137, 137, 20, status.background);
  text(layout, status.label, LEFT + 8, PAGE_HEIGHT - 130, 7.5, status.foreground, "F2");
  text(layout, `REFERENCE  ${guestAssessmentId}`, LEFT + 153, PAGE_HEIGHT - 130, 7.5, [218, 229, 218], "F2");

  const generated = new Intl.DateTimeFormat("en-KE", { dateStyle: "medium", timeStyle: "short" }).format(new Date());
  text(layout, "GENERATED", LEFT, layout.y - 1, 7, palette.muted, "F2");
  text(layout, generated, LEFT, layout.y - 15, 9, palette.ink, "F1");
  text(layout, "RULESET", LEFT + 190, layout.y - 1, 7, palette.muted, "F2");
  text(layout, result.ruleVersionId, LEFT + 190, layout.y - 15, 9, palette.ink, "F1");
  layout.y -= 34;

  const calloutLines = wrapText(result.displayMessage, CONTENT_WIDTH - 26, 9.5);
  const calloutHeight = 18 + calloutLines.length * 14;
  ensureSpace(layout, calloutHeight + 6);
  const callout = statusColors(result.status);
  const calloutBottom = layout.y - calloutHeight;
  rectangle(layout, LEFT, calloutBottom, CONTENT_WIDTH, calloutHeight, callout.background);
  let messageY = layout.y - 16;
  for (const messageLine of calloutLines) {
    text(layout, messageLine, LEFT + 12, messageY, 9.5, callout.foreground, "F1");
    messageY -= 14;
  }
  layout.y = calloutBottom - 12;

  sectionHeading(layout, "Examinations to discuss", "01  |  Provisional options");
  if (result.options.length) {
    for (const exam of result.options) examCard(layout, exam);
  } else {
    paragraph(layout, "No examination is suggested from these answers. A clinician can help discuss the next step.");
    layout.y -= 5;
  }

  sectionHeading(layout, "Other modalities", "02  |  Why an option may be held or absent");
  if (result.whyNot.length) {
    for (const item of result.whyNot) {
      const textLines = wrapText(`${item.modality}: ${item.reason}`, CONTENT_WIDTH - 22, 9);
      ensureSpace(layout, textLines.length * 13 + 8);
      text(layout, "-", LEFT + 3, layout.y, 10, item.level === "BLOCK" ? palette.accent : palette.muted, "F2");
      for (const itemLine of textLines) {
        text(layout, itemLine, LEFT + 16, layout.y, 9, palette.inkSoft, "F1");
        layout.y -= 13;
      }
      layout.y -= 3;
    }
  } else {
    paragraph(layout, "No additional modalities were excluded by this draft assessment.");
  }

  sectionHeading(layout, "Safety items for clinician review", "03  |  Based on answers provided");
  if (result.safetyFlags.length) {
    for (const flag of result.safetyFlags) flagCard(layout, flag);
  } else {
    paragraph(layout, "No safety flags were recorded from the answers provided. A clinician still needs to review whether imaging is appropriate.");
    layout.y -= 5;
  }

  sectionHeading(layout, "Preparation checklist", "04  |  Follow the imaging centre's instructions");
  if (result.prepChecklists.length) {
    for (const checklist of result.prepChecklists) {
      ensureSpace(layout, 28);
      text(layout, checklist.modality, LEFT, layout.y, 9, palette.ink, "F2");
      layout.y -= 15;
      for (const item of checklist.items) {
        const lines = wrapText(item, CONTENT_WIDTH - 20, 8.5);
        ensureSpace(layout, lines.length * 12 + 4);
        text(layout, "-", LEFT + 4, layout.y, 9, palette.accent, "F2");
        for (const itemLine of lines) {
          text(layout, itemLine, LEFT + 17, layout.y, 8.5, palette.inkSoft, "F1");
          layout.y -= 12;
        }
        layout.y -= 3;
      }
      layout.y -= 5;
    }
  } else {
    paragraph(layout, "Follow any instructions given by the clinician or imaging centre.");
  }

  sectionHeading(layout, "Important information", "Please read");
  paragraph(layout, "This summary is a provisional discussion aid, not a diagnosis, treatment plan or scan order. The draft uses the selected body area to label possible examinations; it does not determine whether imaging is needed or choose views, sequences or contrast. A qualified clinician must confirm the appropriate and safe next step.", { size: 8.5, lineHeight: 12, color: palette.inkSoft });
  layout.y -= 5;
  paragraph(layout, "If symptoms may be an emergency, call your local emergency number (999 / 112 in Kenya) or go to the nearest emergency department immediately.", { size: 8.5, lineHeight: 12, color: palette.inkSoft });

  layout.pages.push(layout.commands);
  const pageCount = layout.pages.length;
  for (const pageCommands of layout.pages) {
    const pageLayout = { commands: pageCommands, pageNumber: layout.pages.indexOf(pageCommands) + 1 } as Layout;
    addFooter(pageLayout, pageCount, guestAssessmentId);
  }

  const objects: string[] = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>",
  ];
  const pageReferences: string[] = [];
  for (const pageCommands of layout.pages) {
    const pageObjectId = objects.length + 1;
    const streamObjectId = pageObjectId + 1;
    pageReferences.push(`${pageObjectId} 0 R`);
    const stream = pageCommands.join("\n");
    objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${streamObjectId} 0 R >>`);
    objects.push(`<< /Length ${new TextEncoder().encode(stream).length} >>\nstream\n${stream}\nendstream`);
  }
  objects[1] = `<< /Type /Pages /Kids [${pageReferences.join(" ")}] /Count ${pageReferences.length} >>`;

  let document = "%PDF-1.4\n% Scanfiti assessment summary\n";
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

export function downloadAssessmentPdf(result: AssessmentResult, guestAssessmentId: string): void {
  const file = new Blob([makePdf(result, guestAssessmentId).buffer as ArrayBuffer], { type: "application/pdf" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = "scanfiti-assessment-summary.pdf";
  link.click();
  URL.revokeObjectURL(link.href);
}
