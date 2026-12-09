"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { siteCopy } from "@/lib/copy";
import { Wordmark } from "@/components/marketing/Wordmark";

const links = [
  { href: "/#how-it-works", label: siteCopy.navigation.how },
  { href: "/#scans", label: siteCopy.navigation.scans },
  { href: "/assess", label: siteCopy.navigation.assessment },
  { href: "/account", label: "Sign in" },
  { href: "/#clinicians", label: siteCopy.navigation.clinicians },
  { href: "/#faq", label: siteCopy.navigation.faq },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const menu = menuRef.current;
    const firstLink = menu?.querySelector<HTMLElement>("a");
    firstLink?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
        return;
      }
      if (event.key !== "Tab" || !menu) return;
      const items = Array.from(menu.querySelectorAll<HTMLElement>("a, button"));
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  function closeMenu() {
    setOpen(false);
    toggleRef.current?.focus();
  }

  return (
    <header className="site-header">
      <div className="header-inner page-container">
        <Link className="brand-link" href="/#top" aria-label="Scanfiti home" onClick={() => setOpen(false)}>
          <Wordmark />
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map((link) => <Link key={link.href} href={link.href}>{link.label}</Link>)}
        </nav>
        <Link className="button button-small button-dark header-cta" href="/#waitlist">{siteCopy.navigation.waitlist}</Link>
        <button
          ref={toggleRef}
          type="button"
          className="menu-toggle"
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
        </button>
        {open && (
          <nav ref={menuRef} id="mobile-navigation" className="mobile-nav" aria-label="Mobile navigation">
            {links.map((link) => <Link key={link.href} href={link.href} onClick={closeMenu}>{link.label}</Link>)}
            <Link className="button button-dark" href="/#waitlist" onClick={closeMenu}>{siteCopy.navigation.waitlist}</Link>
          </nav>
        )}
      </div>
    </header>
  );
}
