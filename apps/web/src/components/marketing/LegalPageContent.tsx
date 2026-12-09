import Link from "next/link";

export type LegalSection = {
  title: string;
  paragraphs?: readonly string[];
  bullets?: readonly string[];
};

export function LegalPageContent({
  eyebrow,
  title,
  intro,
  reviewNote,
  sections,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  reviewNote: string;
  sections: readonly LegalSection[];
}) {
  return (
    <main className="legal-page" id="main-content">
      <div className="page-container legal-content">
        <p className="eyebrow eyebrow-dark"><span className="eyebrow-line" />{eyebrow}</p>
        <h1>{title}</h1>
        <p className="legal-intro">{intro}</p>
        <aside className="legal-review-note" aria-label="Pre-launch review note">
          <strong>Pre-launch draft</strong>
          <p>{reviewNote}</p>
        </aside>
        <div className="legal-sections">
          {sections.map((section) => (
            <section className="legal-section" key={section.title}>
              <h2>{section.title}</h2>
              {section.paragraphs?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              {section.bullets && (
                <ul>
                  {section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
                </ul>
              )}
            </section>
          ))}
        </div>
        <p className="legal-contact">Questions? <Link href="/contact">Contact Scanfiti</Link>.</p>
        <Link className="button button-dark" href="/">Return to Scanfiti</Link>
      </div>
    </main>
  );
}
