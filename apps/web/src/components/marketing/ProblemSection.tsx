import { ArrowUpRight, CircleHelp, ClipboardCheck, MapPin } from "lucide-react";
import { siteCopy } from "@/lib/copy";
import { Reveal, RevealGroup } from "@/components/marketing/Reveal";

const icons = [CircleHelp, ClipboardCheck, MapPin];

export function ProblemSection() {
  return (
    <section className="section section-paper problem-section" aria-labelledby="problem-title">
      <div className="page-container">
        <Reveal className="section-heading split-heading">
          <div>
            <p className="eyebrow eyebrow-dark"><span className="eyebrow-line" />{siteCopy.problem.eyebrow}</p>
            <h2 id="problem-title" aria-label={siteCopy.problem.titles[0]}>
              <span className="problem-title-rotator" aria-hidden="true">
                {siteCopy.problem.titles.map((title) => (
                  <span className="problem-title-slide" key={title}>{title}</span>
                ))}
              </span>
            </h2>
          </div>
          <p className="section-intro">{siteCopy.problem.intro}</p>
        </Reveal>
        <RevealGroup className="problem-cards" itemClassName="problem-reveal">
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
        </RevealGroup>
      </div>
    </section>
  );
}
