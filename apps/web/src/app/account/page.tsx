import type { Metadata } from "next";
import { AccountPanel } from "@/components/account/AccountPanel";
import styles from "@/components/account/account.module.css";
import { EmergencyStrip } from "@/components/marketing/EmergencyStrip";
import { Footer } from "@/components/marketing/Footer";
import { Header } from "@/components/marketing/Header";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Scanfiti account",
  robots: { index: false, follow: false },
};

export default function AccountPage() {
  return (
    <>
      <EmergencyStrip />
      <Header />
      <main className={styles.accountPage} id="main-content">
        <section className={styles.accountIntro} aria-labelledby="account-title">
          <p className="eyebrow eyebrow-dark"><span className="eyebrow-line" />Your account</p>
          <h1 id="account-title">Access your Scanfiti account.</h1>
          <p>Log in or create a patient account. You can also complete an assessment as a guest.</p>
        </section>
        <AccountPanel authConfigured={isSupabaseConfigured()} />
      </main>
      <Footer />
    </>
  );
}
