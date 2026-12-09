import { ArrowUpRight, Mail } from "lucide-react";
import { siteCopy } from "@/lib/copy";
import { WaitlistForm } from "@/components/waitlist/WaitlistForm";
import { Reveal } from "@/components/marketing/Reveal";

export function WaitlistSection() {
  return (
    <section className="section waitlist-section" id="waitlist" aria-labelledby="waitlist-title">
      <div className="page-container waitlist-layout">
        <Reveal className="waitlist-copy">
          <p className="eyebrow"><span className="eyebrow-line" />{siteCopy.waitlist.eyebrow}</p>
          <h2 id="waitlist-title">Get Scanfiti <em>updates.</em></h2>
          <p className="waitlist-intro">{siteCopy.waitlist.body}</p>
          <div className="waitlist-aside"><span className="aside-icon"><Mail size={17} aria-hidden="true" /></span><p>One clear update when we have something useful to share.</p><ArrowUpRight size={15} aria-hidden="true" /></div>
        </Reveal>
        <Reveal className="waitlist-form-reveal"><div className="waitlist-form-card"><WaitlistForm /></div></Reveal>
      </div>
    </section>
  );
}
