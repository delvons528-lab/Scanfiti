import { ArrowUpRight, Building2, Stethoscope } from "lucide-react";
import { siteCopy } from "@/lib/copy";
import { RevealGroup } from "@/components/marketing/Reveal";

export function PartnersSection() {
  return (
    <section className="section partners-section" id="clinicians" aria-labelledby="partners-title">
      <RevealGroup className="page-container partners-layout" itemClassName="partner-reveal" stagger={75}>
        <div className="partners-mark" aria-hidden="true"><span className="partner-orbit orbit-one" /><span className="partner-orbit orbit-two" /><Stethoscope size={29} strokeWidth={1.35} /><Building2 size={23} strokeWidth={1.35} /></div>
        <div className="partners-copy">
          <p className="eyebrow eyebrow-dark"><span className="eyebrow-line" />{siteCopy.partners.eyebrow}</p>
          <h2 id="partners-title">{siteCopy.partners.title}</h2>
          <p>{siteCopy.partners.body}</p>
          <a className="button button-outline" href="#waitlist">{siteCopy.partners.cta}<ArrowUpRight size={17} aria-hidden="true" /></a>
          <span className="partner-note">{siteCopy.partners.note}</span>
        </div>
      </RevealGroup>
    </section>
  );
}
