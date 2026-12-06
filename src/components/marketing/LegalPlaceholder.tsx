import Link from "next/link";

export function LegalPlaceholder({ title }: { title: string }) {
  return (
    <main className="legal-page" id="main-content">
      <div className="page-container legal-content">
        <p className="eyebrow eyebrow-dark"><span className="eyebrow-line" />SCANF / INFORMATION</p>
        <h1>{title}</h1>
        <p className="legal-intro">This page is a draft placeholder and is not legal advice.</p>
        <div className="legal-placeholder-box">
          <span>CONTENT PENDING REVIEW</span>
          <p>{"{{LEGAL}}"}</p>
        </div>
        <Link className="button button-dark" href="/">Return to Scanfiti</Link>
      </div>
    </main>
  );
}
