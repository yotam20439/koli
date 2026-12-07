"use client";
import { useState } from "react";
import { REFINES, TEMPLATES } from "@/lib/content";
import { useAction } from "./useAction";
import { CopyButton } from "./CopyButton";
import { SaveDraftButton } from "./SaveDraftButton";

export function PostWriter({ initialTopic, initialTemplate }: { initialTopic: string; initialTemplate: string }) {
  const [template, setTemplate] = useState(TEMPLATES.some((t) => t.id === initialTemplate) ? initialTemplate : "tip");
  const [topic, setTopic] = useState(initialTopic);
  const [notes, setNotes] = useState("");
  const [versions, setVersions] = useState<string[]>([]);
  const { run, busy, error } = useAction();
  const current = TEMPLATES.find((t) => t.id === template)!;

  async function generate(e: React.FormEvent) {
    e.preventDefault();
    const data = await run<{ versions: string[] }>("post", "/api/generate", { action: "post", template, topic, notes });
    if (data) setVersions(data.versions);
  }

  async function refine(i: number, refineId: string) {
    const data = await run<{ text: string }>(`refine-${i}-${refineId}`, "/api/generate", {
      action: "refine",
      refine: refineId,
      text: versions[i],
    });
    if (data) setVersions((v) => v.map((x, j) => (j === i ? data.text : x)));
  }

  return (
    <div className="grid" style={{ gridTemplateColumns: "minmax(0, 1fr)" }}>
      <form className="card" onSubmit={generate}>
        <label>סוג הפוסט</label>
        <div className="chips">
          {TEMPLATES.map((t) => (
            <button type="button" key={t.id} className={`chip ${t.id === template ? "on" : ""}`} onClick={() => setTemplate(t.id)}>
              {t.name}
            </button>
          ))}
        </div>
        <p className="small muted" style={{ marginTop: 10 }}>
          {current.structure} · {current.when}
        </p>
        <div className="field">
          <label htmlFor="topic">על מה הפוסט?</label>
          <input
            id="topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            required
            placeholder="למשל: למה לא צריך להיות גמישה כדי להתחיל פילאטיס"
          />
        </div>
        <div className="field">
          <label htmlFor="notes">
            פרטים שחשוב לכלול
            <span className="hint">לא חובה: מחיר, תאריך, שם של שירות, סיפור שקרה</span>
          </label>
          <textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} style={{ minHeight: 70 }} />
        </div>
        {error && <p className="error" style={{ marginTop: 12 }}>{error}</p>}
        <button className="btn" style={{ marginTop: 18 }} disabled={!!busy}>
          {busy === "post" && <span className="spinner" />}
          {busy === "post" ? "כותב..." : "כתבו לי פוסט"}
        </button>
      </form>

      {versions.length > 0 && (
        <div className="grid cols-2">
          {versions.map((v, i) => (
            <div className="card" key={i}>
              <p className="small muted">גרסה {i + 1}</p>
              <div className="result">{v}</div>
              <div className="result-actions">
                <CopyButton text={v} />
                <SaveDraftButton key={v} text={v} />
                {REFINES.map((r) => (
                  <button key={r.id} className="btn secondary small" disabled={!!busy} onClick={() => refine(i, r.id)}>
                    {busy === `refine-${i}-${r.id}` && <span className="spinner" />}
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
