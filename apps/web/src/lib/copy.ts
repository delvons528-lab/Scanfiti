export const FOOTER_DISCLAIMER =
  "Scanfiti provides general educational guidance on imaging options and is not a medical diagnosis, treatment, or substitute for professional medical advice. Suggestions are based only on the information you provide and may not suit your individual situation. Always consult a qualified doctor before scheduling or declining any scan. If you think you are having a medical emergency, call your local emergency number (999 / 112 in Kenya) or go to the nearest emergency department immediately.";

export const WAITLIST_CONSENT =
  "I agree to be contacted about Scanfiti updates and consent to the processing of my contact details as described in the Privacy Policy. I understand Scanfiti does not provide medical diagnosis.";

export const CONSENT_VERSION = "waitlist-2026-12-06-v1";

export const CONTACT_PHONE = {
  e164: "+254796856089",
  display: "+254 796 856 089",
} as const;

export const siteCopy = {
  emergency: "In an emergency, call 999 / 112 or go to the nearest emergency department. Scanfiti is not for emergencies.",
  navigation: {
    how: "How it works",
    scans: "Scans explained",
    assessment: "Start assessment",
    clinicians: "For clinicians",
    faq: "FAQ",
    waitlist: "Join the waitlist",
  },
  hero: {
    eyebrow: "A clearer conversation about imaging",
    title: "Not sure which scan you need? Start with how you feel.",
    subtitle: "Scanfiti guides you toward the imaging option to discuss with a clinician, checks for safety concerns, and tells you exactly how to prepare.",
    primary: "Join the waitlist",
    secondary: "See how it works",
    trust: "Guidance only, not a diagnosis.",
  },
  problem: {
    eyebrow: "Getting started can be confusing",
    titles: [
      "A scan is one step. Knowing what to ask is another.",
      "Clearer questions help you prepare for your next step.",
      "Good information can make imaging easier to navigate.",
    ],
    intro: "Finding your way through imaging can raise practical questions before you even speak with a provider.",
    cards: [
      { title: "Which scan?", body: "X-ray, Ultrasound, CT or MRI? The names are familiar, but knowing what to ask about can be hard." },
      { title: "How do I prepare?", body: "Some appointments may need fasting or a full bladder. Clear instructions can help you arrive ready." },
      { title: "Where do I go?", body: "Prices and services vary. Comparing options should be easier to understand." },
    ],
  },
  steps: {
    eyebrow: "A simple place to start",
    title: "From symptoms to a better-informed conversation.",
    items: [
      { title: "Tell us where it hurts", body: "Choose a body area and describe what you are experiencing." },
      { title: "Answer safety questions", body: "Share relevant details such as pregnancy or an implant, so they can be raised early." },
      { title: "Review scan options", body: "See general imaging options to discuss with a qualified clinician, with plain-language reasons." },
      { title: "Plan your next step", body: "Get a preparation checklist and, as services become available, explore consultations or imaging centers." },
    ],
  },
  scans: {
    eyebrow: "A quick introduction",
    title: "Four common imaging options.",
    intro: "Explore what each imaging option generally shows, whether it uses ionizing radiation, and what preparation can involve.",
    clinicianLine: "Your clinician decides which scan is right for you.",
    items: [
      { name: "X-ray", mark: "01", radiation: "Uses ionizing radiation", radiationTone: "yes", goodFor: "Often used to look at bones and some chest conditions.", prep: "Usually little preparation. Remove jewellery or metal around the area if asked." },
      { name: "Ultrasound", mark: "02", radiation: "No ionizing radiation", radiationTone: "no", goodFor: "Uses sound waves to create images of organs, soft tissue and blood flow.", prep: "Preparation depends on the scan. You may be asked to fast or arrive with a full bladder." },
      { name: "CT", mark: "03", radiation: "Uses ionizing radiation", radiationTone: "yes", goodFor: "Creates cross-sectional images that can show detail inside the body.", prep: "Instructions vary. If contrast is planned, tell the care team about allergies and kidney problems." },
      { name: "MRI", mark: "04", radiation: "No ionizing radiation", radiationTone: "no", goodFor: "Uses magnets and radio waves to show soft tissues, joints and organs.", prep: "Tell the team about implants or metal in your body, and remove metal items as instructed." },
    ],
  },
  safety: {
    eyebrow: "Your safety comes first",
    title: "Questions that can change the next step.",
    intro: "Scanfiti is designed to ask about safety considerations such as pregnancy, metal implants or pacemakers, kidney problems and contrast allergies.",
    close: "When in doubt, we send you to a doctor, not a scan.",
  },
  features: {
    eyebrow: "Built around clear guidance",
    title: "A more understandable imaging journey.",
    items: [
      {
        title: "Interactive body map",
        body: "A guided way to describe where you feel symptoms.",
        details: "Choose a body area and add a short description to help organize a conversation with a clinician.",
        status: "Coming soon",
      },
      {
        title: "Plain-language report explainer",
        body: "Understand common report terms with a clinician’s guidance.",
        details: "See plain-language explanations of terms in an imaging report, along with questions you may want to ask your clinician.",
        status: "Coming soon",
      },
      {
        title: "Second-opinion image review",
        body: "A way to request an additional professional review.",
        details: "The planned service is for requesting another professional review of imaging information. Eligible studies, reviewer details, process, and any fee will be confirmed before launch.",
        status: "Coming soon",
      },
      {
        title: "Price comparison",
        body: "Compare participating diagnostic centers when available.",
        details: "The comparison is planned to show prices shared by participating centers. Confirm the final price and what is included with the center before booking.",
        status: "Coming soon",
      },
      {
        title: "Prep reminders",
        body: "Receive appointment reminders by SMS or WhatsApp, where available.",
        details: "Reminders may help you remember preparation steps from your imaging center, such as fasting or arriving with a full bladder when instructed.",
        status: "Coming soon",
      },
    ],
  },
  partners: {
    eyebrow: "For care teams",
    title: "Help make imaging easier to navigate.",
    body: "We welcome conversations with radiographers, radiologists and diagnostic centers interested in clearer patient guidance.",
    cta: "Partner with us",
    note: "Use the waitlist form and choose your role to get in touch.",
  },
  payment: {
    eyebrow: "Clear options matter",
    title: "Payment options are being confirmed.",
    body: "Planned payment methods include M-Pesa and card. Availability and any fees will be shared before booking.",
  },
  waitlist: {
    eyebrow: "Be part of what comes next",
    title: "Get Scanfiti updates.",
    body: "Join the waitlist for launch updates. This form collects contact details only, not symptoms or medical history.",
    submit: "Join the waitlist",
    success: "Thanks — you’re on the list. Look out for an update from Scanfiti.",
    error: "We couldn’t submit your details just now. Please try again in a moment.",
    fields: {
      name: "Your name",
      email: "Email address",
      phone: "Phone number (optional)",
      role: "I am a…",
      city: "City (optional)",
    },
    roleOptions: [
      { value: "PATIENT", label: "Patient" },
      { value: "RADIOGRAPHER_RADIOLOGIST", label: "Radiographer / Radiologist" },
      { value: "DIAGNOSTIC_CENTER", label: "Diagnostic center" },
      { value: "OTHER", label: "Other" },
    ],
  },
  faq: {
    eyebrow: "Good questions",
    title: "Frequently asked questions.",
    items: [
      { question: "Is Scanfiti a diagnosis?", answer: "No. Scanfiti offers general educational guidance about imaging options. It does not diagnose or treat any condition." },
      { question: "Do I still need to speak with a doctor?", answer: "Yes. Always speak with a qualified doctor before scheduling or declining a scan. Seek emergency care for urgent symptoms." },
      { question: "Is my health data safe?", answer: "The waitlist form collects contact details only, not symptoms or medical history. Privacy and security details for the full service will be published before launch." },
      { question: "Do you replace my radiologist?", answer: "No. A licensed radiographer or doctor confirms which scan, if any, is appropriate and safe for you." },
      { question: "What does it cost?", answer: "Triage guidance is free. A 30-minute consultation costs KES 500. Scan prices are paid to the center and shown before you book." },
      { question: "Which scans can you guide me toward?", answer: "The service is being designed around X-ray, Ultrasound, CT and MRI. A clinician must confirm the right next step for your situation." },
      { question: "Is it available outside Nairobi?", answer: "Yes. Scanfiti is available in Nairobi and all other counties across Kenya." },
    ],
  },
  footer: {
    tagline: "Clearer questions. Better-informed conversations.",
    links: { privacy: "Privacy Policy", terms: "Terms", contact: "Contact" },
  },
} as const;
