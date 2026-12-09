import { ArrowUpRight, ScanLine, ShieldCheck, ClipboardList, CalendarCheck } from "lucide-react";
import { siteCopy } from "@/lib/copy";
import { Reveal, RevealGroup } from "@/components/marketing/Reveal";

const icons = [ScanLine, ShieldCheck, ClipboardList, CalendarCheck];

export function StepsSection() {
  return (
    <section className="section section-ink steps-section" id="how-it-works" aria-labelledby="steps-title">
      <div className="page-container">
        <Reveal className="section-heading dark-heading">
          <p className="eyebrow"><span className="eyebrow-line" />{siteCopy.steps.eyebrow}</p>
          <div className="steps-title-row"><h2 id="steps-title">From symptoms to a <em>better-informed</em> conversation.</h2><p className="section-side-note">A little more clarity<br />before the next step.</p></div>
        </Reveal>
        <RevealGroup className="steps-grid" itemClassName="steps-reveal">
          {siteCopy.steps.items.map((step, index) => {
            const Icon = icons[index];
            return (
              <article className="step-card" key={step.title}>
                <div className="step-top"><span className="step-number">0{index + 1}</span><span className="step-icon"><Icon size={19} strokeWidth={1.7} aria-hidden="true" /></span></div>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
                {index < siteCopy.steps.items.length - 1 && <span className="step-connector" aria-hidden="true"><ArrowUpRight size={15} /></span>}
              </article>
            );
          })}
        </RevealGroup>
      </div>
    </section>
  );
}
