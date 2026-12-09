export type ScanId = "xray" | "ultrasound" | "ct" | "mri";
type ScanBulletList = readonly [string, string] | readonly [string, string, string];

export interface ScanExamType {
  name: string;
  summary: string;
  informationUrl: string;
}

export interface ScanDetails {
  overview: string;
  goodFor: ScanBulletList;
  typicalTime: string;
  mayNotSuit: ScanBulletList;
  assessmentHref: "/assess";
  informationUrl: string;
  examTypes: readonly ScanExamType[];
}

export const scanDetails: Record<ScanId, ScanDetails> = {
  xray: {
    overview: "X-rays use a small amount of ionizing radiation to create pictures of structures inside the body.",
    goodFor: ["Bones and joints", "Some chest structures"],
    typicalTime: "Typically 15–30 minutes",
    mayNotSuit: [
      "Tell the clinician if you are pregnant or may be pregnant so they can review the need and precautions.",
      "Metal in the area being imaged may interfere with the image; the team may ask you to remove it.",
    ],
    assessmentHref: "/assess",
    informationUrl: "https://www.radiologyinfo.org/en/x-ray",
    examTypes: [
      {
        name: "Chest X-ray",
        summary: "Creates images of the lungs, heart and chest wall.",
        informationUrl: "https://www.radiologyinfo.org/en/info/chestrad",
      },
      {
        name: "Bone and joint X-ray",
        summary: "Images bones and joints, often after an injury or when a clinician needs to assess the area.",
        informationUrl: "https://www.radiologyinfo.org/en/info/bonerad",
      },
      {
        name: "Abdominal X-ray",
        summary: "Creates images of structures in the abdomen. A clinician decides when this exam may be useful.",
        informationUrl: "https://www.radiologyinfo.org/en/info/abdominrad",
      },
    ],
  },
  ultrasound: {
    overview: "Ultrasound uses sound waves to create images of structures inside the body and does not use ionizing radiation.",
    examTypes: [
      {
        name: "Abdominal ultrasound",
        summary: "Images organs in the upper abdomen, such as the liver, gallbladder, kidneys, pancreas, spleen and aorta.",
        informationUrl: "https://www.radiologyinfo.org/en/info/abdominus",
      },
      {
        name: "Obstetric ultrasound (OB)",
        summary: "Used during pregnancy to image the fetus and the mother's uterus and ovaries. The clinician decides the purpose and timing.",
        informationUrl: "https://www.radiologyinfo.org/en/info/obstetricus",
      },
      {
        name: "Pelvic ultrasound",
        summary: "Images organs in the pelvis and lower abdomen. The exam approach depends on the specific question; the care team can explain it.",
        informationUrl: "https://www.radiologyinfo.org/en/info/pelvus",
      },
      {
        name: "Doppler ultrasound",
        summary: "Adds information about blood flow in blood vessels and may be part of another ultrasound exam.",
        informationUrl: "https://www.radiologyinfo.org/en/info/genus",
      },
      {
        name: "Thyroid ultrasound",
        summary: "Images the thyroid and nearby structures in the neck; it may be used to assess a lump or nodule.",
        informationUrl: "https://www.radiologyinfo.org/en/info/us-thyroid",
      },
      {
        name: "Musculoskeletal ultrasound",
        summary: "Images muscles, tendons, ligaments, nerves and joints.",
        informationUrl: "https://www.radiologyinfo.org/en/info/musculous",
      },
    ],
    goodFor: ["Organs and soft tissues", "Blood flow with Doppler"],
    typicalTime: "Typically 30–60 minutes",
    mayNotSuit: [
      "Air or gas can disrupt sound waves, and ultrasound does not pass through bone, so some areas may not show clearly.",
      "Some ultrasound exams use an internal probe; the care team can explain what a specific exam involves.",
    ],
    assessmentHref: "/assess",
    informationUrl: "https://www.radiologyinfo.org/en/info/genus",
  },
  ct: {
    overview: "CT uses X-rays and computer processing to create detailed cross-sectional images of the body.",
    goodFor: ["Detailed cross-sectional images", "Many internal structures"],
    typicalTime: "Typically 10–20 minutes for the scan itself",
    mayNotSuit: [
      "Tell the clinician if you are pregnant or may be pregnant because CT uses X-rays.",
      "If contrast is planned, tell the team about kidney problems or a previous reaction to contrast.",
    ],
    assessmentHref: "/assess",
    informationUrl: "https://www.radiologyinfo.org/en/ctscan",
    examTypes: [
      {
        name: "Head CT",
        summary: "Creates cross-sectional images of the head and brain.",
        informationUrl: "https://www.radiologyinfo.org/en/info/headct",
      },
      {
        name: "Chest CT",
        summary: "Creates detailed cross-sectional images of structures in the chest.",
        informationUrl: "https://www.radiologyinfo.org/en/info/chestct",
      },
      {
        name: "Abdominal and pelvic CT",
        summary: "Images structures in the abdomen and pelvis; some exams use contrast material.",
        informationUrl: "https://www.radiologyinfo.org/en/info/abdominct",
      },
      {
        name: "CT angiography (CTA)",
        summary: "A CT exam that uses contrast material to create images of blood vessels.",
        informationUrl: "https://www.radiologyinfo.org/en/info/angioct",
      },
    ],
  },
  mri: {
    overview: "MRI uses a strong magnetic field and radio waves to create detailed images, without ionizing radiation.",
    goodFor: ["Soft tissues and joints", "The brain and spinal cord"],
    typicalTime: "Typically 30–60 minutes",
    mayNotSuit: [
      "Certain implants, devices, or metal fragments need safety screening before MRI.",
      "Tell the team if enclosed spaces are difficult for you; they can explain available support.",
    ],
    assessmentHref: "/assess",
    informationUrl: "https://www.radiologyinfo.org/en/mri",
    examTypes: [
      {
        name: "Brain MRI",
        summary: "Uses a magnetic field and radio waves to create images of the brain.",
        informationUrl: "https://www.radiologyinfo.org/en/info/mri-brain",
      },
      {
        name: "Spine MRI",
        summary: "Creates detailed images of the spine and surrounding tissues.",
        informationUrl: "https://www.radiologyinfo.org/en/info/spinemr",
      },
      {
        name: "Musculoskeletal MRI",
        summary: "Images joints and nearby soft tissues, such as muscles, tendons and ligaments.",
        informationUrl: "https://www.radiologyinfo.org/en/info/muscmr",
      },
    ],
  },
};

export const SCAN_CLINICIAN_NOTE = "Your clinician decides which scan is right for you.";
