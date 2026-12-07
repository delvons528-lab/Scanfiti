import { z } from "zod";

export const patientSexSchema = z.enum([
  "FEMALE",
  "MALE",
  "INTERSEX",
  "UNDISCLOSED",
]);

export const preferredLanguageSchema = z.enum(["en", "sw"]);

export const patientProfileSchema = z.object({
  fullName: z.string().trim().min(1).max(160),
  dateOfBirth: z.iso.date(),
  sex: patientSexSchema,
  nationalIdCiphertext: z.string().min(1).optional(),
  preferredLanguage: preferredLanguageSchema,
  county: z.string().trim().max(100).optional(),
  city: z.string().trim().max(100).optional(),
});

export type PatientProfile = z.infer<typeof patientProfileSchema>;
export type PatientSex = z.infer<typeof patientSexSchema>;

export const assessmentPatientProfileSchema = z.object({
  ageYears: z.number().int().nonnegative(),
  sex: patientSexSchema,
});

export type AssessmentPatientProfile = z.infer<typeof assessmentPatientProfileSchema>;

export const regionSchema = z.enum([
  "HEAD",
  "NECK",
  "CHEST",
  "ABDOMEN",
  "PELVIS",
  "BACK",
  "UPPER_LIMB",
  "LOWER_LIMB",
  "OTHER",
]);

export type Region = z.infer<typeof regionSchema>;

export const modalitySchema = z.enum(["XRAY", "ULTRASOUND", "CT", "MRI"]);

export type Modality = z.infer<typeof modalitySchema>;
