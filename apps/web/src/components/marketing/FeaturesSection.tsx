import { ArrowUpRight, BellRing, FileSearch, Map, MessagesSquare, Scale } from "lucide-react";
import { siteCopy } from "@/lib/copy";

const icons = [Map, FileSearch, MessagesSquare, Scale, BellRing];

export function FeaturesSection() {
  return (
    <section className="section section-paper features-section" aria-labelledby="features-title">
      <div className="page-container">
        <div className="section-heading split-heading">
          <div>
            <p className="eyebrow eyebrow-dark"><span className="eyebrow-line" />{siteCopy.features.eyebrow}</p>
            <h2 id="features-title">{siteCopy.features.title}</h2>
          </div>
          <p className="section-intro">Some tools are still in development. We’ll share more as they become available.</p>
        </div>
        <div className="feature-grid">
          {siteCopy.features.items.map((feature, index) => {
            const Icon = icons[index];
            const planned = feature.status === "Planned";
            return (
              <article className="feature-card" key={feature.title}>
                <div className="feature-top"><span className="feature-icon"><Icon size={19} strokeWidth={1.65} aria-hidden="true" /></span><span className={`status-badge ${planned ? "status-planned" : ""}`}>{planned ? "In development" : feature.status}</span></div>
                <h3>{feature.title}</h3><p>{feature.body}</p>
                <ArrowUpRight className="feature-arrow" size={16} aria-hidden="true" />
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
