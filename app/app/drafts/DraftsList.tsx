"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAction } from "../useAction";
import { CopyButton } from "../CopyButton";

export type DraftRow = {
  id: number;
  text: string;
  status: "draft" | "scheduled";
  source: string;
  scheduled_at: string | null;
  created: string;
};

function localInputValue(d: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function Draft({ d, pageName }: { d: DraftRow; pageName: string | null }) {
  const router = useRouter();
  const { run, busy, error } = useAction();
  const [text, setText] = useState(d.text);
  const [at, setAt] = useState(() => {
    const t = new Date(Date.now() + 86_400_000);
    t.setHours(19, 0, 0, 0);
    return localInputValue(t);
  });
  const [scheduling, setScheduling] = useState(false);
  const dirty = text !== d.text;
  const scheduled = d.status === "scheduled";

  return (
    <div className="card" style={scheduled ? { borderColor: "var(--ok)" } : undefined}>
      <p className="small muted" style={{ marginBottom: 8 }}>
        {scheduled && d.scheduled_at ? (
          <span className="success">
            מתוזמן לפייסבוק: {new Date(d.scheduled_at).toLocaleString("he-IL", { dateStyle: "medium", timeStyle: "short" })}
          </span>
        ) : (
          <>טיוטה · נשמרה {d.created}{d.source === "improve" ? " · גרסה משופרת של פוסט קיים" : ""}</>
        )}
      </p>
      <textarea value={text} onChange={(e) => setText(e.target.value)} readOnly={scheduled} style={{ minHeight: 160 }} />
      {error && <p className="error" style={{ marginTop: 8 }}>{error}</p>}
      <div className="result-actions">
        <CopyButton text={text} />
        {dirty && (
          <button className="btn small" disabled={!!busy} onClick={() => run("save", "/api/drafts", { action: "update", id: d.id, text })}>
            {busy === "save" && <span className="spinner" />} שמירה
          </button>
        )}
        {scheduled ? (
          <button
            className="btn secondary small"
            disabled={!!busy}
            onClick={async () => {
              if (confirm("לבטל את התזמון? הפוסט יימחק מהתזמון בפייסבוק ויחזור לטיוטות.")) await run("un", "/api/drafts", { action: "unschedule", id: d.id });
            }}
          >
            {busy === "un" && <span className="spinner" />} ביטול תזמון
          </button>
        ) : pageName ? (
          <button className="btn secondary small" disabled={!!busy || dirty} title={dirty ? "קודם שמרו את השינויים" : ""} onClick={() => setScheduling((s) => !s)}>
            תזמון לפייסבוק
          </button>
        ) : null}
        <button
          className="btn secondary small"
          disabled={!!busy}
          onClick={async () => {
            if (confirm(scheduled ? "למחוק? גם התזמון בפייסבוק יבוטל." : "למחוק את הטיוטה?")) {
              if (await run("del", "/api/drafts", { action: "delete", id: d.id })) router.refresh();
            }
          }}
        >
          מחיקה
        </button>
      </div>
      {scheduling && !scheduled && (
        <div style={{ display: "flex", gap: 12, alignItems: "end", flexWrap: "wrap", marginTop: 16 }}>
          <div>
            <label htmlFor={`at-${d.id}`}>מתי לפרסם בעמוד {pageName}?</label>
            <input id={`at-${d.id}`} type="datetime-local" value={at} onChange={(e) => setAt(e.target.value)} dir="ltr" />
          </div>
          <button
            className="btn small"
            disabled={!!busy}
            onClick={async () => {
              if (await run("sch", "/api/drafts", { action: "schedule", id: d.id, at: new Date(at).toISOString() })) setScheduling(false);
            }}
          >
            {busy === "sch" && <span className="spinner" />} אישור תזמון
          </button>
          <p className="small muted" style={{ width: "100%", margin: 0 }}>
            הפוסט יופיע בפייסבוק רק במועד שבחרתם. עד אז אפשר לבטל אותו כאן או במתכנן של Meta Business Suite.
          </p>
        </div>
      )}
    </div>
  );
}

export function DraftsList({ drafts, pageName }: { drafts: DraftRow[]; pageName: string | null }) {
  if (!drafts.length)
    return (
      <div className="card center">
        <p className="muted">עדיין אין טיוטות. כל פוסט שכותבים אפשר לשמור לכאן.</p>
        <Link href="/app" className="btn">לכתיבת פוסט</Link>
      </div>
    );
  return (
    <div className="stack">
      {!pageName && (
        <p className="notice">
          רוצים לתזמן ישירות לעמוד הפייסבוק? <Link href="/app/page-posts">חברו את העמוד</Link>.
        </p>
      )}
      {drafts.map((d) => (
        <Draft key={`${d.id}-${d.status}-${d.text.length}`} d={d} pageName={pageName} />
      ))}
    </div>
  );
}
