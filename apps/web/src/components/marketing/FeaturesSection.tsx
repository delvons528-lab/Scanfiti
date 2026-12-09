import { BellRing, FileSearch, Map, MessagesSquare, Plus, Scale } from "lucide-react";
import { siteCopy } from "@/lib/copy";
import { Reveal, RevealGroup } from "@/components/marketing/Reveal";

const icons = [Map, FileSearch, MessagesSquare, Scale, BellRing];

export function FeaturesSection() {
  return (
    <section className="section section-paper features-section" aria-labelledby="features-title">
      <div className="page-container">
        <Reveal className="section-heading split-heading">
          <div>
            <p className="eyebrow eyebrow-dark"><span className="eyebrow-line" />{siteCopy.features.eyebrow}</p>
            <h2 id="features-title">{siteCopy.features.title}</h2>
          </div>
          <p className="section-intro">Some tools are still in development. We’ll share more as they become available.</p>
        </Reveal>
        <RevealGroup className="feature-grid" itemClassName="feature-reveal">
          {siteCopy.features.items.map((feature, index) => {
            const Icon = icons[index];
            return (
              <details className="feature-card" key={feature.title}>
                <summary className="feature-card-summary">
                  <span className="feature-top"><span className="feature-icon"><Icon size={19} strokeWidth={1.65} aria-hidden="true" /></span><span className="status-badge">{feature.status}</span></span>
                  <h3>{feature.title}</h3>
                  <span className="feature-preview">{feature.body}</span>
                  <Plus className="feature-toggle" size={17} aria-hidden="true" />
                </summary>
                <div className="feature-details">
                  <span className="feature-details-label">WHAT TO EXPECT</span>
                  <p>{feature.details}</p>
                </div>
              </details>
            );
          })}
        </RevealGroup>
      </div>
    </section>
  );
}
