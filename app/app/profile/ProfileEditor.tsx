"use client";
import Link from "next/link";
import { useState } from "react";
import { useAction } from "../useAction";

export function ProfileEditor(props: { voice: string; business: string }) {
  const [voice, setVoice] = useState(props.voice);
  const [business, setBusiness] = useState(props.business);
  const [saved, setSaved] = useState(false);
  const { run, busy, error } = useAction();

  async function save() {
    setSaved(false);
    if (await run("save", "/api/profile", { voice, business }, "PUT")) setSaved(true);
  }

  return (
    <div className="stack">
      <div className="grid cols-2">
        <div className="card">
          <label htmlFor="voice">מדריך הקול</label>
          <textarea id="voice" value={voice} onChange={(e) => setVoice(e.target.value)} style={{ minHeight: 380 }} />
        </div>
        <div className="card">
          <label htmlFor="business">על העסק</label>
          <textarea id="business" value={business} onChange={(e) => setBusiness(e.target.value)} style={{ minHeight: 380 }} />
        </div>
      </div>
      {error && <p className="error">{error}</p>}
      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <button className="btn" onClick={save} disabled={!!busy}>
          {busy && <span className="spinner" />} שמירת שינויים
        </button>
        <Link href="/app" className="btn secondary">
          לכתיבת פוסט
        </Link>
        {saved && <span className="success">נשמר</span>}
      </div>
    </div>
  );
}
