"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowUpRight, CheckCircle2, CircleAlert } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { CONSENT_VERSION, WAITLIST_CONSENT, siteCopy } from "@/lib/copy";
import { waitlistSchema, type WaitlistFormValues, type WaitlistInput } from "@/lib/validation/waitlist";

type WaitlistFields = {
  name: string;
  email: string;
  phone: string;
  role: string;
  city: string;
  consent: string;
};

export function WaitlistForm() {
  const [notice, setNotice] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<WaitlistFormValues, unknown, WaitlistInput>({
    resolver: zodResolver(waitlistSchema),
    defaultValues: { name: "", email: "", phone: "", role: "PATIENT", city: "", consent: false, website: "", source: "landing-page" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setNotice(null);
    const query = new URLSearchParams(window.location.search);
    const payload = {
      ...values,
      consentVersion: CONSENT_VERSION,
      source: "landing-page",
      utmSource: query.get("utm_source") ?? undefined,
      utmMedium: query.get("utm_medium") ?? undefined,
      utmCampaign: query.get("utm_campaign") ?? undefined,
      utmTerm: query.get("utm_term") ?? undefined,
      utmContent: query.get("utm_content") ?? undefined,
    };
    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Waitlist submission failed");
      setNotice({ kind: "success", text: siteCopy.waitlist.success });
      reset({ name: "", email: "", phone: "", role: "PATIENT", city: "", consent: false, website: "", source: "landing-page" });
    } catch {
      setNotice({ kind: "error", text: siteCopy.waitlist.error });
    }
  });

  function fieldError(field: keyof WaitlistFields): string | undefined {
    return errors[field]?.message;
  }

  return (
    <form className="waitlist-form" onSubmit={onSubmit} noValidate>
      <div className="honeypot" aria-hidden="true">
        <label htmlFor="website">Leave this field empty</label>
        <input id="website" type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>
      <div className="form-grid">
        <div className="form-field">
          <label htmlFor="waitlist-name">{siteCopy.waitlist.fields.name}<span aria-hidden="true">*</span></label>
          <input id="waitlist-name" autoComplete="name" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "name-error" : undefined} {...register("name")} />
          {errors.name && <p className="field-error" id="name-error">{fieldError("name")}</p>}
        </div>
        <div className="form-field">
          <label htmlFor="waitlist-email">{siteCopy.waitlist.fields.email}<span aria-hidden="true">*</span></label>
          <input id="waitlist-email" type="email" autoComplete="email" inputMode="email" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "email-error" : undefined} {...register("email")} />
          {errors.email && <p className="field-error" id="email-error">{fieldError("email")}</p>}
        </div>
        <div className="form-field">
          <label htmlFor="waitlist-phone">{siteCopy.waitlist.fields.phone}</label>
          <input id="waitlist-phone" type="tel" autoComplete="tel" inputMode="tel" placeholder="+254 7XX XXX XXX" aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? "phone-help phone-error" : "phone-help"} {...register("phone")} />
          <p className="field-hint" id="phone-help">Kenyan numbers: +254, 07xx or 01xx.</p>
          {errors.phone && <p className="field-error" id="phone-error">{fieldError("phone")}</p>}
        </div>
        <div className="form-field">
          <label htmlFor="waitlist-role">{siteCopy.waitlist.fields.role}<span aria-hidden="true">*</span></label>
          <select id="waitlist-role" aria-invalid={Boolean(errors.role)} aria-describedby={errors.role ? "role-error" : undefined} {...register("role")}>
            {siteCopy.waitlist.roleOptions.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}
          </select>
          {errors.role && <p className="field-error" id="role-error">{fieldError("role")}</p>}
        </div>
        <div className="form-field form-field-wide">
          <label htmlFor="waitlist-city">{siteCopy.waitlist.fields.city}</label>
          <input id="waitlist-city" autoComplete="address-level2" aria-invalid={Boolean(errors.city)} aria-describedby={errors.city ? "city-error" : undefined} {...register("city")} />
          {errors.city && <p className="field-error" id="city-error">{fieldError("city")}</p>}
        </div>
      </div>
      <div className="consent-wrap">
        <input id="waitlist-consent" type="checkbox" aria-invalid={Boolean(errors.consent)} aria-describedby={errors.consent ? "consent-error" : undefined} {...register("consent")} />
        <label htmlFor="waitlist-consent">{WAITLIST_CONSENT}</label>
      </div>
      {errors.consent && <p className="field-error consent-error" id="consent-error">{fieldError("consent")}</p>}
      <div className="form-submit-row">
        <button className="button button-accent form-submit" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Joining…" : siteCopy.waitlist.submit}<ArrowUpRight size={17} aria-hidden="true" />
        </button>
        <span className="form-required-note">* Required</span>
      </div>
      <p className={`form-notice ${notice ? `notice-${notice.kind}` : ""}`} aria-live="polite" role="status">
        {notice && (notice.kind === "success" ? <CheckCircle2 size={17} aria-hidden="true" /> : <CircleAlert size={17} aria-hidden="true" />)}
        <span>{notice?.text}</span>
      </p>
    </form>
  );
}
