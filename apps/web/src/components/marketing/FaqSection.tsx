import { siteCopy } from "@/lib/copy";
import { RevealGroup } from "@/components/marketing/Reveal";

export function FaqSection() {
  return (
    <section className="section section-paper faq-section" id="faq" aria-labelledby="faq-title">
      <RevealGroup className="page-container faq-layout" itemClassName="faq-layout-reveal">
        <div className="faq-heading"><p className="eyebrow eyebrow-dark"><span className="eyebrow-line" />{siteCopy.faq.eyebrow}</p><h2 id="faq-title">{siteCopy.faq.title}</h2><p>Still have a question? <a href="/contact">Get in touch <span aria-hidden="true">↗</span></a></p></div>
        <RevealGroup className="faq-list" itemClassName="faq-item-reveal">
          {siteCopy.faq.items.map((item, index) => (
            <details className="faq-item" key={item.question}>
              <summary><span className="faq-number">0{index + 1}</span><span>{item.question}</span><span className="faq-plus" aria-hidden="true" /></summary>
              <div className="faq-answer">
                <p>{item.answer}</p>
                {item.question === "What does it cost?" && <a className="faq-cost-link" href="#cost">See the cost overview</a>}
              </div>
            </details>
          ))}
        </RevealGroup>
      </RevealGroup>
    </section>
  );
}
