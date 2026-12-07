"use client";
import { useState } from "react";

export function LeadForm() {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const res = await fetch("/api/lead", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (res.ok) setState("done");
    else {
      setError((await res.json().catch(() => ({}))).error || "משהו השתבש. נסו שוב.");
      setState("error");
    }
  }

  if (state === "done")
    return (
      <div className="card center">
        <h3>תודה! קיבלנו.</h3>
        <p className="muted">נחזור אליכם תוך יומיים עם פרטים על ההצטרפות.</p>
      </div>
    );

  return (
    <form className="card" onSubmit={onSubmit}>
      <div className="grid cols-2">
        <div className="field">
          <label htmlFor="name">שם</label>
          <input id="name" name="name" required />
        </div>
        <div className="field" style={{ marginTop: 0 }}>
          <label htmlFor="business">שם העסק ותחום</label>
          <input id="business" name="business" required placeholder="למשל: סטודיו לפילאטיס בחיפה" />
        </div>
        <div className="field" style={{ marginTop: 0 }}>
          <label htmlFor="email">אימייל</label>
          <input id="email" name="email" type="email" required dir="ltr" />
        </div>
        <div className="field" style={{ marginTop: 0 }}>
          <label htmlFor="phone">טלפון (לא חובה)</label>
          <input id="phone" name="phone" type="tel" dir="ltr" />
        </div>
      </div>
      <div className="field">
        <label htmlFor="message">מה הכי קשה לכם היום בכתיבת תוכן? (לא חובה)</label>
        <textarea id="message" name="message" style={{ minHeight: 80 }} />
      </div>
      {state === "error" && <p className="error">{error}</p>}
      <button className="btn" style={{ marginTop: 18 }} disabled={state === "sending"}>
        {state === "sending" ? <span className="spinner" /> : null}
        אני רוצה להצטרף לבטא
      </button>
    </form>
  );
}
