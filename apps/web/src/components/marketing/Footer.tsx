import Link from "next/link";
import { ArrowUpRight, MoveUpRight } from "lucide-react";
import { CONTACT_PHONE, FOOTER_DISCLAIMER, siteCopy } from "@/lib/copy";
import { Wordmark } from "@/components/marketing/Wordmark";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="page-container footer-main">
        <div className="footer-brand"><Link href="/#top" aria-label="Scanfiti home"><Wordmark /></Link><p>{siteCopy.footer.tagline}</p><Link className="footer-backtop" href="/#top">Back to top <MoveUpRight size={14} aria-hidden="true" /></Link></div>
        <div className="footer-links-wrap"><span className="footer-label">EXPLORE</span><nav className="footer-links" aria-label="Footer navigation"><Link href="/#how-it-works">How it works</Link><Link href="/#scans">Scans explained</Link><Link href="/#clinicians">For clinicians</Link><Link href="/#faq">FAQ</Link></nav></div>
        <div className="footer-links-wrap"><span className="footer-label">INFORMATION</span><nav className="footer-links" aria-label="Legal navigation"><Link href="/privacy">{siteCopy.footer.links.privacy}</Link><Link href="/terms">{siteCopy.footer.links.terms}</Link><Link href="/contact">{siteCopy.footer.links.contact}<ArrowUpRight size={13} aria-hidden="true" /></Link><a href={`tel:${CONTACT_PHONE.e164}`}>Call {CONTACT_PHONE.display}</a></nav></div>
        <div className="footer-emergency"><span className="footer-label">PLEASE REMEMBER</span><p>For urgent symptoms, call 999 / 112 or go to the nearest emergency department.</p></div>
      </div>
      <div className="page-container footer-disclaimer"><span className="footer-label">IMPORTANT INFORMATION</span><p>{FOOTER_DISCLAIMER}</p></div>
      <div className="page-container footer-bottom"><span>© {new Date().getFullYear()} Scanfiti</span><span>Made for clearer conversations <span aria-hidden="true">✳</span></span></div>
    </footer>
  );
}
