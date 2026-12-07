# Clinical rule review register

**Status: pending radiologist review.** Every rule in this register is currently marked `clinicalReview: "pending"` in `packages/triage-engine/src/index.ts`. No rule is approved for clinical use. A local development preview is available when `ASSESSMENT_PUBLIC` is unset; production and other public deployments remain closed unless the flag is explicitly enabled. Do not set `ASSESSMENT_PUBLIC=true` on a public deployment until a licensed radiologist has reviewed and signed off every rule and the service has completed its clinical governance review.

These rules provide triage guidance only. They do not diagnose, interpret images, decide that medical care is unnecessary, or issue a scan order. An emergency answer stops the assessment and shows the emergency instruction without suggesting a scan. Every displayed scan option is for discussion with a clinician.

| Rule ID | Provisional behavior | Review status |
| --- | --- | --- |
| `emergency-red-flags` | Any reported emergency flag stops the assessment and suppresses scan options. | pending |
| `pediatric-review` | Age under 16 or unknown age requires clinician review. | pending |
| `pregnancy-review` | Yes or uncertain pregnancy requires clinician review; CT is held from options while pregnancy status needs review. | pending |
| `cancer-history-review` | Yes or uncertain cancer history requires clinician review. | pending |
| `mri-device-screen` | A reported or uncertain implant or metal fragment holds MRI from the options pending MRI-team screening. | pending |
| `ct-contrast-screen` | Kidney disease/dialysis, diabetes, contrast reaction, metformin use, or thyroid disease is raised for clinician review before any contrast plan. | pending |
| `claustrophobia-review` | Reported or uncertain difficulty with enclosed spaces is raised for discussion with the MRI team. | pending |
| `breastfeeding-information` | Reported or uncertain breastfeeding status is included in the clinician handoff. | pending |
| `region-scan-options` | The selected body region maps to provisional scan options for discussion; no mapping exists for “another area.” | pending |
| `pregnancy-lower-abdomen-options` | The example pathway for pregnancy with lower-right abdominal symptoms lists ultrasound and holds CT. | pending |
| `modality-question-mapping` | Shared symptom answers and modality-specific MRI and CT safety questions are grouped into four draft pathways. | pending |
| `draft-examination-target` | The selected body area is formatted as a provisional exam label; views, sequences, contrast and the need for imaging remain for a clinician to determine. | pending |
| `spine-emergency-follow-up` | New leg weakness or bladder/bowel control change in the spine follow-up stops the assessment. | pending |
| `head-emergency-follow-up` | A recent seizure in the head follow-up stops the assessment. | pending |
| `spine-numbness-review` | New or uncertain numbness/tingling in a spine follow-up requires clinician review. | pending |
| `head-vision-review` | A new or uncertain vision change in a head follow-up requires clinician review. | pending |
| `musculoskeletal-review` | Inability to bear weight, visible deformity, or an uncertain answer requires clinician review. | pending |

The four modality pathways reuse the common symptom intake. X-ray, ultrasound, CT and MRI question summaries appear before submission; the result labels a body-area examination for discussion. These summaries and labels are drafts, not a substitute for modality-specific local protocols. The cited public guidance is background for clinician review; it does not validate the rule implementation or establish imaging criteria:

- [NHS: Chest pain](https://www.nhs.uk/symptoms/chest-pain/) — urgent help information for chest pain with associated symptoms.
- [NHS: Sepsis](https://www.nhs.uk/conditions/sepsis/) — possible emergency signs.
- [NHS: Testicle pain](https://www.nhs.uk/symptoms/testicle-pain/) — urgent advice for sudden or severe pain.
- [Somerset NHS Foundation Trust: Cauda equina syndrome](https://www.somersetft.nhs.uk/trauma-and-orthopaedics/trauma-and-orthopaedics/spinal-surgery-service/cauda-equina-syndrome/) — symptoms involving bladder/bowel function and leg weakness.
- [RadiologyInfo: MRI safety](https://www.radiologyinfo.org/en/info/safety-mr) — implant and metal screening considerations for MRI.
- [RadiologyInfo: Contrast material](https://www.radiologyinfo.org/en/info/safety-contrast) — contrast screening and preparation considerations.

## Sign-off record

No radiologist sign-off has been recorded. Before changing any rule to `approved`, record the reviewer’s name and qualifications, review date, rule IDs and version, evidence or protocol reviewed, and any conditions or expiry date here. Re-review is required whenever a rule or its user-facing explanation changes.
