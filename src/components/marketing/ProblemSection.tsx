import { ArrowUpRight, CircleHelp, ClipboardCheck, MapPin } from "lucide-react";
import { siteCopy } from "@/lib/copy";

const icons = [CircleHelp, ClipboardCheck, MapPin];

export function ProblemSection() {
  return (
    <section className="section section-paper problem-section" aria-labelledby="problem-title">
      <div className="page-container">
        <div className="section-heading split-heading">
          <div>
            <p className="eyebrow eyebrow-dark"><span className="eyebrow-line" />{siteCopy.problem.eyebrow}</p>
            <h2 id="problem-title">{siteCopy.problem.title}</h2>
          </div>
          <p className="section-intro">{siteCopy.problem.intro}</p>
        </div>
        <div className="problem-cards">
          {siteCopy.problem.cards.map((card, index) => {
            const Icon = icons[index];
            return (
              <article className="problem-card" key={card.title}>
                <div className="card-icon"><Icon size={21} strokeWidth={1.7} aria-hidden="true" /><span>0{index + 1}</span></div>
                <h3>{card.title}</h3>
                <p>{card.body}</p>
                <ArrowUpRight className="card-arrow" size={17} aria-hidden="true" />
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
