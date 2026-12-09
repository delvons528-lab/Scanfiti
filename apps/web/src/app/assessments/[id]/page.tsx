import type { Metadata } from "next";
import { SavedAssessmentResult } from "@/components/assessment/SavedAssessmentResult";
import { AssessmentDraftBanner } from "@/components/assessment/AssessmentDraftBanner";
import { EmergencyStrip } from "@/components/marketing/EmergencyStrip";
import { Footer } from "@/components/marketing/Footer";
import { Header } from "@/components/marketing/Header";
import styles from "@/components/assessment/assessment.module.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Saved assessment result",
  robots: { index: false, follow: false },
};

export default async function SavedAssessmentPage({ params }: PageProps<"/assessments/[id]">) {
  const { id } = await params;

  return (
    <>
      <EmergencyStrip />
      <Header />
      <AssessmentDraftBanner visible={process.env.NODE_ENV !== "production"} />
      <main className={styles.page} id="main-content">
        <div className={styles.main}>
          <SavedAssessmentResult accessId={id} />
        </div>
      </main>
      <Footer />
    </>
  );
}
