import { Banknote, Building2, ClipboardCheck } from "lucide-react";
import { consultationPriceLabel, formatPrice, pricing } from "@/lib/pricing";

const costItems = [
  {
    title: "Triage guidance",
    amount: formatPrice(pricing.triagePriceMinor),
    detail: "Free, always.",
    Icon: ClipboardCheck,
  },
  {
    title: "Consultations",
    amount: `From ${consultationPriceLabel}`,
    detail: "The consultation fee will be confirmed before you book.",
    Icon: Banknote,
  },
  {
    title: "Your scan",
    amount: "Paid to the center",
    detail: "The center’s price is shown before you book.",
    Icon: Building2,
  },
];

export function CostSection() {
  return (
    <section className="section section-paper cost-section" id="cost" aria-labelledby="cost-title">
      <div className="page-container">
        <div className="section-heading cost-heading">
          <p className="eyebrow eyebrow-dark"><span className="eyebrow-line" />Clear costs before you book</p>
          <h2 id="cost-title">Know what is free, what is pending, and who you pay.</h2>
        </div>
        <div className="cost-grid">
          {costItems.map(({ title, amount, detail, Icon }) => (
            <article className="cost-card" key={title}>
              <span className="cost-icon"><Icon size={19} strokeWidth={1.7} aria-hidden="true" /></span>
              <h3>{title}</h3>
              <p className="cost-amount">{amount}</p>
              <p className="cost-detail">{detail}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
