import type { Metadata } from "next";
import { LegalPageContent } from "@/components/marketing/LegalPageContent";

export const metadata: Metadata = { title: "Privacy Policy", alternates: { canonical: "/privacy" } };

export default function PrivacyPage() {
  return (
    <LegalPageContent
      eyebrow="SCANF / PRIVACY"
      title="Privacy Policy"
      intro="This pre-launch draft describes information collected through the Scanfiti waitlist. Privacy details for the full service are still being prepared."
      reviewNote="Before public sign-ups, Scanfiti must confirm the data controller, legal basis, service providers, data locations, retention period, privacy request process and contact details with Kenyan counsel. This is not the final privacy policy."
      sections={[
        {
          title: "Information the waitlist collects",
          paragraphs: ["If you join the waitlist, the form asks for your name, email address and role. Phone number and city are optional. The form also records the consent text version and time, the landing-page source, and campaign labels when they are present in the link you used."],
        },
        {
          title: "How it is used",
          paragraphs: ["The waitlist information is used to manage your request to hear from Scanfiti and to send an acknowledgement or updates. Campaign labels may be used to understand which outreach brought people to the waitlist."],
        },
        {
          title: "Health information",
          paragraphs: ["The waitlist form does not ask for symptoms or medical history. Please do not enter health information in its fields."],
        },
        {
          title: "Storage, email and retention",
          paragraphs: ["The site is designed to store waitlist entries in its database and may use an email provider to send a confirmation when that feature is configured. The production storage and email providers, their processing locations, who can access entries, the retention period and how to request access or deletion still need to be confirmed before public sign-ups."],
        },
        {
          title: "Analytics",
          paragraphs: ["The current site does not include an analytics tracker. The waitlist may store campaign labels supplied in the page URL, as described above."],
        },
      ]}
    />
  );
}
