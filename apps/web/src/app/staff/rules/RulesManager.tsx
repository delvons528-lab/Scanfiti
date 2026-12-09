"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import styles from "./rules.module.css";

interface RuleDefinition { id: string; summary: string }
export interface RuleSetView {
  id: string;
  version: string;
  ruleIds: string[];
  rationale: string;
  active: boolean;
  authorId: string | null;
  approvedBy: string | null;
  approvedAt: string | null;
  createdAt: string;
}

export function RulesManager({ actorId, ruleCatalog, rules }: { actorId: string; ruleCatalog: RuleDefinition[]; rules: RuleSetView[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  const [version, setVersion] = useState("");
  const [rationale, setRationale] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function createDraft(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/staff/rules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ version, ruleIds: selected, rationale }),
      });
      const body = await response.json() as { message?: string };
      if (!response.ok) { setMessage(body.message ?? "Draft could not be saved."); return; }
      setMessage("Draft saved for independent review.");
      setVersion(""); setRationale(""); setSelected([]);
      router.refresh();
    } catch { setMessage("Draft could not be saved. Try again."); }
    finally { setBusy(false); }
  }

  async function approve(id: string) {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/staff/rules/${id}/approve`, { method: "POST" });
      const body = await response.json() as { message?: string };
      if (!response.ok) { setMessage(body.message ?? "Rule approval could not be saved."); return; }
      setMessage("Rule draft approved.");
      router.refresh();
    } catch { setMessage("Rule approval could not be saved. Try again."); }
    finally { setBusy(false); }
  }

  return (
    <>
      <section className={styles.panel}>
        <h2>Create a draft</h2>
        <form onSubmit={createDraft} className={styles.form}>
          <label>Version<input required maxLength={32} value={version} onChange={(event) => setVersion(event.target.value)} placeholder="0.4-review" /></label>
          <fieldset><legend>Rules included in this review</legend>
            {ruleCatalog.map((rule) => <label className={styles.ruleChoice} key={rule.id}><input type="checkbox" checked={selected.includes(rule.id)} onChange={(event) => setSelected((items) => event.target.checked ? [...items, rule.id] : items.filter((item) => item !== rule.id))} /><span><strong>{rule.id}</strong><small>{rule.summary}</small></span></label>)}
          </fieldset>
          <label>Review rationale<textarea required minLength={5} maxLength={2000} value={rationale} onChange={(event) => setRationale(event.target.value)} rows={4} /></label>
          <button disabled={busy || selected.length === 0} type="submit">Save draft</button>
          {message && <p role="status">{message}</p>}
        </form>
      </section>

      <section className={styles.list} aria-label="Rule set history">
        <h2>Review history</h2>
        {rules.length === 0 ? <p>No rule drafts yet.</p> : rules.map((rule) => (
          <article className={styles.ruleCard} key={rule.id}>
            <header><div><h3>{rule.version}</h3><p>{rule.active ? "Approved rule set" : rule.approvedAt ? "Previously approved" : "Draft awaiting independent review"}</p></div><time dateTime={rule.createdAt}>{new Date(rule.createdAt).toLocaleString("en-GB", { timeZone: "Africa/Nairobi" })} EAT</time></header>
            <p>{rule.rationale || "No rationale provided."}</p>
            <ul>{rule.ruleIds.map((id) => <li key={id}>{id}</li>)}</ul>
            {!rule.approvedAt && rule.authorId !== actorId && <button disabled={busy} type="button" onClick={() => void approve(rule.id)}>Approve draft</button>}
          </article>
        ))}
      </section>
    </>
  );
}
