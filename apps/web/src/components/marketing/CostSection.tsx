import { Banknote, Building2, ClipboardCheck, MessageCircle, Phone } from "lucide-react";
import { CONTACT_PHONE } from "@/lib/copy";
import { consultationPriceLabel, formatPrice, pricing } from "@/lib/pricing";
import { Reveal, RevealGroup } from "@/components/marketing/Reveal";

const costItems = [
  {
    title: "Triage guidance",
    amount: formatPrice(pricing.triagePriceMinor),
    detail: "Free, always.",
    Icon: ClipboardCheck,
    actions: [],
  },
  {
    title: "Consultations",
    amount: consultationPriceLabel,
    detail: "For a 30-minute consultation.",
    Icon: Banknote,
    actions: [
      { label: "Call to book", href: `tel:${CONTACT_PHONE.e164}`, Icon: Phone, external: false },
      {
        label: "WhatsApp to book",
        href: `https://wa.me/${CONTACT_PHONE.e164.replace("+", "")}?text=${encodeURIComponent("Hi, I would like to book a 30-minute consultation.")}`,
        Icon: MessageCircle,
        external: true,
      },
    ],
  },
  {
    title: "Your scan",
    amount: "Paid to the center",
    detail: "The center’s price is shown before you book.",
    Icon: Building2,
    actions: [],
  },
];

export function CostSection() {
  return (
    <section className="section section-paper cost-section" id="cost" aria-labelledby="cost-title">
      <div className="page-container">
        <Reveal className="section-heading cost-heading">
          <p className="eyebrow eyebrow-dark"><span className="eyebrow-line" />Clear costs before you book</p>
          <h2 id="cost-title">Know what is free, what a consultation costs, and who you pay.</h2>
        </Reveal>
        <RevealGroup className="cost-grid" itemClassName="cost-reveal">
          {costItems.map(({ title, amount, detail, Icon, actions }) => (
            <article className="cost-card" key={title}>
              <span className="cost-icon"><Icon size={19} strokeWidth={1.7} aria-hidden="true" /></span>
              <h3>{title}</h3>
              <p className="cost-amount">{amount}</p>
              <p className="cost-detail">{detail}</p>
              {actions.length > 0 && (
                <div className="cost-actions" aria-label="Contact Scanfiti to book a consultation">
                  {actions.map(({ label, href, Icon: ActionIcon, external }) => (
                    <a className="button button-outline button-small" href={href} key={label} rel={external ? "noreferrer" : undefined} target={external ? "_blank" : undefined}>
                      <ActionIcon size={15} aria-hidden="true" />{label}
                    </a>
                  ))}
                </div>
              )}
            </article>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
