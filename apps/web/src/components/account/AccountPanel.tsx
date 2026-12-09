"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { User } from "@supabase/supabase-js";
import { resolveAppRole, type AppRole } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/client";
import styles from "./account.module.css";

type Mode = "login" | "signup";
type AccountView = { email: string; role: AppRole };

function toAccountView(user: User): AccountView {
  return { email: user.email ?? "", role: resolveAppRole(user.app_metadata) };
}

export function AccountPanel({ authConfigured }: { authConfigured: boolean }) {
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [account, setAccount] = useState<AccountView | null>(null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!authConfigured) return;
    const authStatus = new URLSearchParams(window.location.search).get("auth");
    const authStatusMessage = authStatus === "confirmed"
      ? "Your email is confirmed. Log in to your account."
      : authStatus === "confirmation-failed"
        ? "We couldn’t confirm that link. Request a new confirmation email and try again."
        : authStatus === "unavailable"
          ? "Account access is not configured yet."
          : "";
    let active = true;
    const supabase = createClient();
    void supabase.auth.getUser().then(({ data, error }) => {
      if (!active) return;
      setAccount(error || !data.user ? null : toAccountView(data.user));
      if (authStatusMessage) setMessage(authStatusMessage);
    }).catch(() => {
      if (active) setAccount(null);
    });
    return () => { active = false; };
  }, [authConfigured]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!authConfigured) return;

    setPending(true);
    setMessage("");
    try {
      const supabase = createClient();
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
        });
        if (error) {
          setMessage("We couldn’t create the account. Check the details or try logging in.");
        } else if (data.session && data.user) {
          setAccount(toAccountView(data.user));
          setPassword("");
          setMessage("Your account is ready.");
        } else {
          setPassword("");
          setMessage("Check your email to confirm your account before logging in.");
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error || !data.user) {
          setMessage("We couldn’t log you in. Check your email and password, then try again.");
        } else {
          setAccount(toAccountView(data.user));
          setPassword("");
          setMessage("You’re logged in.");
        }
      }
    } catch {
      setMessage("Account access is temporarily unavailable. Please try again later.");
    } finally {
      setPending(false);
    }
  }

  async function logOut() {
    if (!authConfigured) return;
    setPending(true);
    try {
      const { error } = await createClient().auth.signOut({ scope: "local" });
      setAccount(null);
      setMessage(error ? "You’ve been logged out of this device." : "You’re logged out.");
    } catch {
      setMessage("We couldn’t log you out. Please try again.");
    } finally {
      setPending(false);
    }
  }

  if (!authConfigured) {
    return <p className={styles.notice} role="status">Account access is not configured yet.</p>;
  }

  if (account) {
    return (
      <section className={styles.signedIn} aria-label="Account status">
        <p className={styles.eyebrow}>Signed in</p>
        <h2>{account.role.replaceAll("_", " ").toLowerCase()}</h2>
        <p>{account.email}</p>
        <button className={styles.submitButton} type="button" disabled={pending} onClick={() => void logOut()}>
          {pending ? "Please wait…" : "Log out"}
        </button>
        {message && <p className={styles.message} role="status">{message}</p>}
      </section>
    );
  }

  return (
    <div className={styles.panel}>
      <div className={styles.modeSwitch} aria-label="Account action">
        <button type="button" aria-pressed={mode === "login"} onClick={() => { setMode("login"); setMessage(""); }}>Log in</button>
        <button type="button" aria-pressed={mode === "signup"} onClick={() => { setMode("signup"); setMessage(""); }}>Create account</button>
      </div>
      <p className={styles.roleNote}>New accounts start with the patient role. Staff roles are assigned by an administrator.</p>
      <form className={styles.form} onSubmit={(event) => void submit(event)}>
        <label htmlFor="account-email">Email address</label>
        <input id="account-email" name="email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} />
        <label htmlFor="account-password">Password</label>
        <input id="account-password" name="password" type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} required minLength={8} maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} />
        <button className={styles.submitButton} type="submit" disabled={pending}>
          {pending ? "Please wait…" : mode === "signup" ? "Create patient account" : "Log in"}
        </button>
        <p className={styles.message} role="status" aria-live="polite">{message}</p>
      </form>
    </div>
  );
}
