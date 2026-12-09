import { Reveal, RevealGroup } from "@/components/marketing/Reveal";

const journeySteps = [
  "Tell us how you feel",
  "See your options and safety checks",
  "Talk to a clinician",
  "Prepare and get your scan",
];

export function AfterJoinSection() {
  return (
    <section className="section section-paper after-join-section" aria-labelledby="after-join-title">
      <div className="page-container">
        <Reveal className="section-heading after-join-heading">
          <p className="eyebrow eyebrow-dark"><span className="eyebrow-line" />A guided next step</p>
          <h2 id="after-join-title">What happens after you join</h2>
        </Reveal>
        <RevealGroup className="journey-timeline" itemClassName="journey-reveal" role="list" itemRole="listitem">
          {journeySteps.map((step, index) => (
            <div className="journey-timeline-item" key={step}>
              <span className="journey-step-number">0{index + 1}</span>
              <span>{step}</span>
            </div>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
