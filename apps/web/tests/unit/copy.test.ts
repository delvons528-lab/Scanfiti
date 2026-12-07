import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FOOTER_DISCLAIMER, WAITLIST_CONSENT, siteCopy } from "@/lib/copy";
import { scanDetails } from "@/lib/scans";

const bannedPhrases = ["diagnose you", "we detect", "ai doctor", "replace your doctor", "guaranteed", "100% accurate", "fda/kmpdc approved", "cure", "cures", "curing", "detect disease", "detects disease", "detecting disease"];

function readSiteSource(directory: string): string {
  return readdirSync(directory, { withFileTypes: true }).filter((entry) => entry.name !== "generated").map((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? readSiteSource(path) : /\.(ts|tsx)$/.test(entry.name) ? readFileSync(path, "utf8") : "";
  }).join("\n");
}

describe("public site copy", () => {
  it("includes the required disclaimer and consent copy verbatim", () => {
    expect(FOOTER_DISCLAIMER).toBe("Scanfiti provides general educational guidance on imaging options and is not a medical diagnosis, treatment, or substitute for professional medical advice. Suggestions are based only on the information you provide and may not suit your individual situation. Always consult a qualified doctor before scheduling or declining any scan. If you think you are having a medical emergency, call your local emergency number (999 / 112 in Kenya) or go to the nearest emergency department immediately.");
    expect(WAITLIST_CONSENT).toBe("I agree to be contacted about Scanfiti updates and consent to the processing of my contact details as described in the Privacy Policy. I understand Scanfiti does not provide medical diagnosis.");
  });

  it("keeps banned phrases out of site copy and source", () => {
    const sourceRoot = join(process.cwd(), "apps", "web", "src");
    const renderedCopy = `${FOOTER_DISCLAIMER} ${WAITLIST_CONSENT} ${JSON.stringify(siteCopy)} ${JSON.stringify(scanDetails)} ${readSiteSource(sourceRoot)}`.toLowerCase();
    for (const phrase of bannedPhrases) {
      const escapedPhrase = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      expect(new RegExp(`\\b${escapedPhrase}\\b`).test(renderedCopy), `Banned phrase: ${phrase}`).toBe(false);
    }
  });
});
