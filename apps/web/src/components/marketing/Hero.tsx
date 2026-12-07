import { ArrowDownRight, ArrowUpRight, MoveUpRight } from "lucide-react";
import { siteCopy } from "@/lib/copy";
import { BodyMapVisual } from "@/components/marketing/BodyMapVisual";

export function Hero() {
  return (
    <section className="hero-section" id="top" aria-labelledby="hero-title">
      <div className="hero-grid page-container">
        <div className="hero-copy">
          <p className="eyebrow"><span className="eyebrow-line" />{siteCopy.hero.eyebrow}</p>
          <h1 id="hero-title">Not sure which scan you need? <em>Start with how you feel.</em></h1>
          <p className="hero-description">{siteCopy.hero.subtitle}</p>
          <div className="hero-actions">
            <a className="button button-accent" href="#waitlist">{siteCopy.hero.primary}<ArrowUpRight size={17} aria-hidden="true" /></a>
            <a className="text-link" href="#how-it-works">{siteCopy.hero.secondary}<ArrowDownRight size={16} aria-hidden="true" /></a>
          </div>
          <div className="hero-trust"><span className="trust-check" aria-hidden="true">✓</span><span>{siteCopy.hero.trust}</span><span className="trust-divider" /><span className="review-placeholder">{"{{PLACEHOLDER: clinical review confirmation}}"}</span></div>
          <div className="hero-footnote"><span>DESIGNED FOR A CLEARER FIRST STEP</span><MoveUpRight size={14} aria-hidden="true" /></div>
        </div>
        <div className="hero-art-wrap"><BodyMapVisual /><div className="hero-stamp"><span>SCANF</span><span>01</span></div></div>
      </div>
      <div className="hero-scroll page-container"><span>SCROLL TO EXPLORE</span><span className="scroll-rule" /></div>
    </section>
  );
}
