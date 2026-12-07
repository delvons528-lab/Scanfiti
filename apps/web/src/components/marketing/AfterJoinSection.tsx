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
        <div className="section-heading after-join-heading">
          <p className="eyebrow eyebrow-dark"><span className="eyebrow-line" />A guided next step</p>
          <h2 id="after-join-title">What happens after you join</h2>
        </div>
        <ol className="journey-timeline">
          {journeySteps.map((step, index) => (
            <li className="journey-timeline-item" key={step}>
              <span className="journey-step-number">0{index + 1}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
