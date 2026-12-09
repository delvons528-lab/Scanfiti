# Clinical rule review register

**Status: pending radiologist review.** Every rule in this register is currently marked `clinicalReview: "pending"` in `packages/triage-engine/src/index.ts`. No rule is approved for clinical use. A local development preview is available when `ASSESSMENT_PUBLIC` is unset; production and other public deployments remain closed unless the flag is explicitly enabled. Do not set `ASSESSMENT_PUBLIC=true` on a public deployment until a licensed radiologist has reviewed and signed off every rule and the service has completed its clinical governance review.

These rules provide provisional triage guidance only. They do not diagnose, interpret images, decide that medical care is unnecessary, or issue a scan order. An emergency answer stops the ordinary assessment and shows urgent instructions first; any examination examples shown afterward are informational only. Every displayed scan option is for discussion with a clinician.

| Rule ID | Provisional behavior | Review status |
| --- | --- | --- |
| `emergency-red-flags` | Stop when a warning sign is reported as happening now. | pending |
| `historical-emergency-review` | Previous or uncertain warning signs receive clinician review. | pending |
| `pediatric-review` | Age under 16 or unknown age receives clinician review. | pending |
| `pregnancy-review` | Reported or uncertain pregnancy receives clinician review. | pending |
| `cancer-history-review` | Reported or uncertain cancer history receives clinician review. | pending |
| `mri-device-screen` | MRI is withheld from the options when a device or metal risk is reported. | pending |
| `ct-contrast-screen` | Contrast-related answers are raised for clinician review. | pending |
| `claustrophobia-review` | Claustrophobia is raised for MRI team review. | pending |
| `breastfeeding-information` | Breastfeeding is included in the clinician safety handoff. | pending |
| `region-scan-options` | Body region maps to provisional scan options to discuss. | pending |
| `pregnancy-lower-abdomen-options` | Pregnancy with lower-right abdominal pain prioritizes ultrasound and holds CT. | pending |
| `modality-question-mapping` | Shared symptom answers are summarized by modality; available MRI and CT safety checks affect provisional options. | pending |
| `draft-examination-target` | A selected body area is formatted as a provisional examination label; it does not choose views, sequences, contrast, or determine need. | pending |
| `emergency-indicative-imaging` | Information-only emergency examination examples are mapped from reported warning signs and area; emergency teams decide what is needed. | pending |
| `spine-emergency-follow-up` | New spine weakness or bladder/bowel changes stop the flow for emergency care. | pending |
| `head-emergency-follow-up` | A recent seizure stops the flow for emergency care. | pending |
| `spine-numbness-review` | New spine numbness or tingling is raised for clinician review. | pending |
| `head-vision-review` | A new head-related vision change is raised for clinician review. | pending |
| `musculoskeletal-review` | Inability to bear weight or visible deformity receives clinician review. | pending |

The four modality pathways reuse the common symptom intake. X-ray, ultrasound, CT and MRI question summaries appear before submission; the result labels a body-area examination for discussion. These summaries and labels are drafts, not a substitute for modality-specific local protocols. The cited public guidance is background for clinician review; it does not validate the rule implementation or establish imaging criteria:

- [NHS: Chest pain](https://www.nhs.uk/symptoms/chest-pain/) — urgent help information for chest pain with associated symptoms.
- [NHS: Sepsis](https://www.nhs.uk/conditions/sepsis/) — possible emergency signs.
- [NHS: Testicle pain](https://www.nhs.uk/symptoms/testicle-pain/) — urgent advice for sudden or severe pain.
- [Somerset NHS Foundation Trust: Cauda equina syndrome](https://www.somersetft.nhs.uk/trauma-and-orthopaedics/trauma-and-orthopaedics/spinal-surgery-service/cauda-equina-syndrome/) — symptoms involving bladder/bowel function and leg weakness.
- [RadiologyInfo: MRI safety](https://www.radiologyinfo.org/en/info/safety-mr) — implant and metal screening considerations for MRI.
- [RadiologyInfo: Contrast material](https://www.radiologyinfo.org/en/info/safety-contrast) — contrast screening and preparation considerations.

## Provisional examination labels and emergency examples

Every label and every emergency example below is `clinicalReview: "pending"`. These strings name examinations only. They do not establish that a scan is needed, choose views or protocol, or replace a clinician's decision. Emergency results keep the urgent message and Call 999 action first; the additional examples are explicitly for information only and never appear as bookable options.

The label formatter covers every body-map choice:

| Body-map region | Subregions covered |
| --- | --- |
| Head | General, front of head, back of head, eye, ear, jaw, another part |
| Neck | General, front of neck, back of neck, another part |
| Chest | General, centre, left side, right side |
| Abdomen | General, upper right, upper middle, upper left, lower right, lower middle, lower left |
| Pelvis | Pelvis, general pelvic area, another part |
| Back or spine | General, upper back, lower back, spine |
| Shoulder, arm, wrist or hand | Shoulder, upper arm, elbow, forearm, wrist, hand, general area |
| Hip, leg, ankle or foot | Hip, thigh, knee, lower leg, ankle, foot, general area |
| Another area | Another area, general area |

Examples include X-ray of the left knee (usually 2 views), abdominal ultrasound (upper right area), pelvic ultrasound, MRI of the spine (lower back or the area you chose), CT scan of the head, and Chest X-ray. X-ray and CT labels carry an ionizing-radiation badge; ultrasound and MRI labels do not. The result rationale is the matching provisional rule rationale. All of this wording needs radiologist review before public activation.

The emergency information mapping is also pending review:

| Reported warning sign | Information-only example(s) |
| --- | --- |
| Sudden severe headache or loss of consciousness; recent seizure in the head follow-up | CT scan of the head |
| Chest pain with breathlessness or sweating | Heart tracing (ECG), Chest X-ray, and possibly CT if the emergency team decides |
| Coughing blood | Chest X-ray and possibly CT if the emergency team decides |
| Rigid abdomen or vomiting blood | Abdominal ultrasound or CT scan of the abdomen |
| New leg weakness or bladder/bowel change | MRI of the spine |
| Major trauma | Up to three labels based on the selected body area |
| Sudden severe scrotal pain | Pelvic ultrasound |
| Possible sepsis signs | Up to three labels based on the selected body area |

Relevant background for clinical review includes [NICE head injury recommendations](https://www.nice.org.uk/guidance/ng232/chapter/recommendations), [NICE spinal injury recommendations](https://www.nice.org.uk/guidance/ng41/chapter/Recommendations), [NICE ectopic pregnancy recommendations](https://www.nice.org.uk/guidance/NG126/chapter/diagnosis-of-viable-intrauterine-pregnancy-and-of-tubal-ectopic-pregnancy), and [NHS chest pain urgent-help information](https://www.nhs.uk/symptoms/chest-pain/). These references are background only; they do not validate this mapping or establish imaging criteria for Scanfiti.

## Sign-off record

No radiologist sign-off has been recorded. Before changing any rule to `approved`, record the reviewer’s name and qualifications, review date, rule IDs and version, evidence or protocol reviewed, and any conditions or expiry date here. Re-review is required whenever a rule or its user-facing explanation changes.
