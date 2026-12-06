import { ArrowUpRight, CircleDot } from "lucide-react";
import { siteCopy } from "@/lib/copy";

export function ScansSection() {
  return (
    <section className="section section-paper scans-section" id="scans" aria-labelledby="scans-title">
      <div className="page-container">
        <div className="section-heading scans-heading">
          <div>
            <p className="eyebrow eyebrow-dark"><span className="eyebrow-line" />{siteCopy.scans.eyebrow}</p>
            <h2 id="scans-title">{siteCopy.scans.title}</h2>
          </div>
          <p className="section-intro">{siteCopy.scans.intro}</p>
        </div>
        <div className="scan-grid">
          {siteCopy.scans.items.map((scan) => (
            <article className="scan-card" key={scan.name}>
              <div className="scan-card-top"><span>{scan.mark} / MODALITY</span><ArrowUpRight size={16} aria-hidden="true" /></div>
              <h3>{scan.name}</h3>
              <p className="scan-good-for">{scan.goodFor}</p>
              <div className={`radiation-pill radiation-${scan.radiationTone}`}><CircleDot size={13} aria-hidden="true" />{scan.radiation}</div>
              <div className="scan-prep"><span>PREPARATION</span><p>{scan.prep}</p></div>
            </article>
          ))}
        </div>
        <p className="scan-clinician-line"><span className="clinician-spark">✳</span>{siteCopy.scans.clinicianLine}</p>
      </div>
    </section>
  );
}
