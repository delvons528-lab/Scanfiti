import { CreditCard, Smartphone } from "lucide-react";
import { siteCopy } from "@/lib/copy";

export function PaymentSection() {
  return (
    <section className="payment-section" aria-labelledby="payment-title">
      <div className="page-container payment-inner">
        <div className="payment-copy"><p className="eyebrow eyebrow-dark"><span className="eyebrow-line" />{siteCopy.payment.eyebrow}</p><h2 id="payment-title">{siteCopy.payment.title}</h2><p>{siteCopy.payment.body}</p></div>
        <div className="payment-options" aria-label="Planned payment methods">
          <span className="payment-option"><Smartphone size={18} aria-hidden="true" />M-Pesa <small>PLANNED</small></span>
          <span className="payment-option"><CreditCard size={18} aria-hidden="true" />Card <small>PLANNED</small></span>
        </div>
      </div>
    </section>
  );
}
