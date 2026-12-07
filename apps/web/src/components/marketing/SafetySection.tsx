import { ArrowUpRight, BadgeAlert, Check } from "lucide-react";
import { siteCopy } from "@/lib/copy";

const topics = ["Pregnancy", "Metal implants & pacemakers", "Kidney problems", "Contrast allergies"];

export function SafetySection() {
  return (
    <section className="section safety-section" aria-labelledby="safety-title">
      <div className="page-container safety-layout">
        <div className="safety-copy">
          <p className="eyebrow"><span className="eyebrow-line" />{siteCopy.safety.eyebrow}</p>
          <h2 id="safety-title">{siteCopy.safety.title}</h2>
          <p className="safety-intro">{siteCopy.safety.intro}</p>
          <p className="safety-close">“{siteCopy.safety.close}”</p>
          <p className="safety-note">{siteCopy.safety.note}</p>
        </div>
        <div className="safety-panel">
          <div className="safety-panel-header"><span className="safety-alert-icon"><BadgeAlert size={20} aria-hidden="true" /></span><div><span>SAFETY CHECK</span><h3>Details worth raising.</h3></div></div>
          <ul>
            {topics.map((topic) => <li key={topic}><span className="safety-check"><Check size={14} aria-hidden="true" /></span>{topic}<ArrowUpRight size={14} aria-hidden="true" /></li>)}
          </ul>
          <div className="safety-panel-foot"><span>WHEN INFORMATION IS UNCLEAR</span><span>ASK A CLINICIAN <ArrowUpRight size={13} aria-hidden="true" /></span></div>
        </div>
      </div>
    </section>
  );
}
