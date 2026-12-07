"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "../components/Logo";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))),
    });
    if (res.ok) router.push("/app");
    else {
      setError((await res.json().catch(() => ({}))).error || "הכניסה נכשלה");
      setBusy(false);
    }
  }

  return (
    <main className="narrow" style={{ maxWidth: 440, paddingTop: 72 }}>
      <div className="center" style={{ marginBottom: 24 }}>
        <Logo />
      </div>
      <form className="card" onSubmit={onSubmit}>
        <h2>כניסה</h2>
        <div className="field">
          <label htmlFor="email">אימייל</label>
          <input id="email" name="email" type="email" required dir="ltr" autoComplete="email" />
        </div>
        <div className="field">
          <label htmlFor="code">
            קוד גישה
            <span className="hint">הקוד שקיבלת מאיתנו בהצטרפות</span>
          </label>
          <input id="code" name="code" required dir="ltr" autoComplete="one-time-code" style={{ letterSpacing: "0.15em" }} />
        </div>
        {error && <p className="error" style={{ marginTop: 12 }}>{error}</p>}
        <button className="btn" style={{ marginTop: 20, width: "100%" }} disabled={busy}>
          {busy && <span className="spinner" />} כניסה
        </button>
      </form>
      <p className="center small muted" style={{ marginTop: 16 }}>
        אין לך קוד? <a href="/#join">הצטרפות לבטא</a>
      </p>
    </main>
  );
}
