import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { scanDetails, SCAN_CLINICIAN_NOTE, type ScanId } from "@/lib/scans";
import type { siteCopy } from "@/lib/copy";
import { RevealGroup, RevealMotion } from "@/components/marketing/Reveal";

type ScanCopy = (typeof siteCopy.scans.items)[number];

export function ScanInformationPage({ scanId, scan }: { scanId: ScanId; scan: ScanCopy }) {
  const details = scanDetails[scanId];

  return (
    <RevealMotion>
    <main className="scan-guide-page" id="main-content">
      <section className="scan-guide-hero" aria-labelledby="scan-guide-title">
        <div className="page-container scan-guide-hero-inner">
          <div className="scan-guide-heading">
            <p className="eyebrow"><span className="eyebrow-line" />SCANF / SCAN GUIDE</p>
            <h1 id="scan-guide-title">{scan.name}</h1>
            <p className="scan-guide-summary">{details.overview}</p>
            <p className="scan-guide-kicker">GENERAL INFORMATION / CLINICIAN-LED CARE</p>
          </div>
          <div className="scan-guide-art" aria-hidden="true">
            <div className="scan-guide-art-topline"><span>SCANF / IMAGING FILE</span><span>{scan.mark} / 04</span></div>
            <svg className="scan-guide-art-svg" viewBox="0 0 440 280" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="guideSweep" x1="0" y1="0" x2="1" y2="0">
                  <stop stopColor="#E5B755" stopOpacity="0" />
                  <stop offset=".5" stopColor="#E5B755" stopOpacity=".8" />
                  <stop offset="1" stopColor="#E5B755" stopOpacity="0" />
                </linearGradient>
              </defs>
              <circle cx="220" cy="138" r="112" stroke="#9AB1A3" strokeOpacity=".28" />
              <circle cx="220" cy="138" r="82" stroke="#9AB1A3" strokeOpacity=".38" strokeDasharray="3 8" />
              <path d="M220 13v250M30 138h380" stroke="#9AB1A3" strokeOpacity=".17" strokeDasharray="2 8" />
              <path d="M42 151h88l17-10 12 22 16-47 18 72 19-101 20 113 20-57 14 19 16-11h116" stroke="url(#guideSweep)" strokeWidth="3" />
              <circle cx="220" cy="138" r="6" fill="#E5B755" />
              <circle cx="220" cy="138" r="17" stroke="#E5B755" strokeOpacity=".4" />
            </svg>
            <div className="scan-guide-art-bottomline"><span>EDUCATIONAL OVERVIEW</span><span>NOT A DIAGNOSIS</span></div>
          </div>
        </div>
      </section>

      <div className="page-container scan-guide-content">
        <aside className="scan-guide-note" aria-label="General information notice">
          <strong>General guide</strong>
          <p>This information cannot determine whether you need a scan. A qualified clinician should decide which scan, if any, is appropriate for you.</p>
        </aside>

        <section className="scan-type-section" aria-labelledby="scan-type-heading">
          <div className="scan-guide-section-heading">
            <p className="eyebrow eyebrow-dark"><span className="eyebrow-line" />{scan.name.toUpperCase()} EXAM TYPES</p>
            <h2 id="scan-type-heading">Common {scan.name} examinations.</h2>
            <p>These are examples, not a complete list. The clinician and imaging center will confirm the right exam and explain what it involves.</p>
          </div>
          <RevealGroup className="scan-type-grid" itemClassName="scan-type-reveal">
            {details.examTypes.map((exam, index) => (
              <article className="scan-type-card" key={exam.name}>
                <span className="scan-type-mark" aria-hidden="true">{scan.name.toUpperCase()} / {String(index + 1).padStart(2, "0")}</span>
                <h3>{exam.name}</h3>
                <p>{exam.summary}</p>
                <a className="scan-type-link" href={exam.informationUrl} rel="noopener noreferrer" target="_blank">
                  Read about this exam<ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </article>
            ))}
          </RevealGroup>
        </section>

        <div className="scan-guide-info-grid">
          <section className="scan-guide-panel">
            <span className="scan-guide-panel-index">01 / OVERVIEW</span>
            <h2>What it may help show</h2>
            <ul>{details.goodFor.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>
          <section className="scan-guide-panel">
            <span className="scan-guide-panel-index">02 / PREPARATION</span>
            <h2>Getting ready</h2>
            <p>{scan.prep}</p>
            <p>Follow the instructions from your clinician and imaging center for your specific exam.</p>
          </section>
          <section className="scan-guide-panel scan-guide-panel-safety">
            <span className="scan-guide-panel-index">03 / SAFETY</span>
            <h2>Points to discuss</h2>
            <ul>{details.mayNotSuit.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>
          <section className="scan-guide-panel">
            <span className="scan-guide-panel-index">04 / APPOINTMENT</span>
            <h2>Typical time</h2>
            <p>{details.typicalTime}. The time can vary by exam and center.</p>
          </section>
        </div>

        <section className="scan-guide-source">
          <div>
            <p className="eyebrow eyebrow-dark"><span className="eyebrow-line" />FURTHER READING</p>
            <h2>Learn more about {scan.name}</h2>
            <p>Read a patient guide from RadiologyInfo. Exam details and preparation vary by procedure.</p>
          </div>
          <a className="button button-dark" href={details.informationUrl} rel="noopener noreferrer" target="_blank">
            RadiologyInfo guide<ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </section>
        <p className="scan-page-clinician-note">{SCAN_CLINICIAN_NOTE}</p>
        <div className="scan-page-actions">
          <Link className="button button-dark" href="/#scans">Back to all scan types</Link>
          <Link className="text-link scan-guide-home-link" href="/">Return to Scanfiti</Link>
        </div>
      </div>
    </main>
    </RevealMotion>
  );
}
