export type ScanId = "xray" | "ultrasound" | "ct" | "mri";

type ScanBulletList = readonly [string, string] | readonly [string, string, string];

export interface ScanDetails {
  goodFor: ScanBulletList;
  typicalTime: string;
  mayNotSuit: ScanBulletList;
  assessmentHref: "/assess";
}

export const scanDetails = {
  xray: {
    goodFor: ["Bones and joints", "Some chest structures"],
    typicalTime: "Typically 15–30 minutes",
    mayNotSuit: [
      "Tell the clinician if you are pregnant or may be pregnant so they can review the need and precautions.",
      "Metal in the area being imaged may interfere with the image; the team may ask you to remove it.",
    ],
    assessmentHref: "/assess",
  },
  ultrasound: {
    goodFor: ["Organs and soft tissues", "Blood flow with Doppler"],
    typicalTime: "Typically 30–60 minutes",
    mayNotSuit: [
      "Air or gas can disrupt sound waves, and ultrasound does not pass through bone, so some areas may not show clearly.",
      "Some ultrasound exams use an internal probe; the care team can explain what a specific exam involves.",
    ],
    assessmentHref: "/assess",
  },
  ct: {
    goodFor: ["Detailed cross-sectional images", "Many internal structures"],
    typicalTime: "Typically 10–20 minutes for the scan itself",
    mayNotSuit: [
      "Tell the clinician if you are pregnant or may be pregnant because CT uses X-rays.",
      "If contrast is planned, tell the team about kidney problems or a previous reaction to contrast.",
    ],
    assessmentHref: "/assess",
  },
  mri: {
    goodFor: ["Soft tissues and joints", "The brain and spinal cord"],
    typicalTime: "Typically 30–60 minutes",
    mayNotSuit: [
      "Certain implants, devices, or metal fragments need safety screening before MRI.",
      "Tell the team if enclosed spaces are difficult for you; they can explain available support.",
    ],
    assessmentHref: "/assess",
  },
} as const satisfies Record<ScanId, ScanDetails>;

export const SCAN_CLINICIAN_NOTE = "Your clinician decides which scan is right for you.";
