import { CreditCard, Smartphone } from "lucide-react";
import { siteCopy } from "@/lib/copy";
import { Reveal, RevealGroup } from "@/components/marketing/Reveal";

export function PaymentSection() {
  return (
    <section className="payment-section" aria-labelledby="payment-title">
      <div className="page-container payment-inner">
        <Reveal className="payment-copy"><p className="eyebrow eyebrow-dark"><span className="eyebrow-line" />{siteCopy.payment.eyebrow}</p><h2 id="payment-title">{siteCopy.payment.title}</h2><p>{siteCopy.payment.body}</p></Reveal>
        <RevealGroup className="payment-options" itemClassName="payment-reveal" ariaLabel="Planned payment methods">
          <span className="payment-option"><Smartphone size={18} aria-hidden="true" />M-Pesa <small>PLANNED</small></span>
          <span className="payment-option"><CreditCard size={18} aria-hidden="true" />Card <small>PLANNED</small></span>
        </RevealGroup>
      </div>
    </section>
  );
}
