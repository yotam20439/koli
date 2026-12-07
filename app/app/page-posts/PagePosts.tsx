"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { SocialPost } from "@/lib/meta";
import { useAction } from "../useAction";
import { CopyButton } from "../CopyButton";
import { SaveDraftButton } from "../SaveDraftButton";

export function ConnectPanel({ enabled }: { enabled: boolean }) {
  return (
    <div className="card" style={{ maxWidth: 640 }}>
      <h3>חיבור עמוד פייסבוק ואינסטגרם</h3>
      <p className="muted">
        אחרי החיבור המערכת תקרא את הפוסטים שכבר פרסמתם, תראה מה עבד הכי טוב, ותציע גרסאות משופרות. אפשר גם לתזמן פוסטים
        לעמוד הפייסבוק, ושום דבר לא מתפרסם בלי שתאשרו.
      </p>
      <p className="small muted">
        אינסטגרם מתחבר דרך עמוד הפייסבוק המקושר אליו, ורק בחשבון עסקי או חשבון יוצר.
      </p>
      {enabled ? (
        <a href="/api/meta/start" className="btn">
          התחברות עם פייסבוק
        </a>
      ) : (
        <p className="notice">החיבור לפייסבוק עוד לא הופעל במערכת. בינתיים אפשר לכתוב פוסטים ולשמור טיוטות כרגיל.</p>
      )}
    </div>
  );
}

export function PagePicker({ pages }: { pages: { id: string; name: string; ig?: string }[] }) {
  const router = useRouter();
  const { run, busy, error } = useAction();
  return (
    <div className="card" style={{ maxWidth: 640 }}>
      <h3>איזה עמוד לחבר?</h3>
      <div className="stack">
        {pages.map((p) => (
          <button
            key={p.id}
            className="btn secondary"
            style={{ width: "100%", justifyContent: "space-between" }}
            disabled={!!busy}
            onClick={async () => {
              if (await run(p.id, "/api/meta", { action: "select", pageId: p.id })) router.refresh();
            }}
          >
            <span>{p.name}</span>
            <span className="small muted">{p.ig ? `@${p.ig}` : "בלי אינסטגרם מקושר"}</span>
          </button>
        ))}
      </div>
      {error && <p className="error">{error}</p>}
    </div>
  );
}

function when(iso: string) {
  return new Date(iso).toLocaleDateString("he-IL", { day: "numeric", month: "short" });
}

export function PostsView(props: {
  pageName: string;
  igUsername: string | null;
  posts: SocialPost[];
  error: string;
  hasProfile: boolean;
}) {
  const router = useRouter();
  const { run, busy, error } = useAction();
  const [analysis, setAnalysis] = useState("");
  const [improved, setImproved] = useState<Record<string, string>>({});
  const [filter, setFilter] = useState<"all" | "facebook" | "instagram">("all");
  const shown = props.posts.filter((p) => filter === "all" || p.network === filter);
  const best = Math.max(1, ...props.posts.map((p) => p.likes + p.comments * 2));

  return (
    <div className="stack">
      <div className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div>
          <strong>{props.pageName}</strong>
          {props.igUsername && <span className="muted"> · אינסטגרם @{props.igUsername}</span>}
          <div className="small muted">{props.posts.length} פוסטים אחרונים עם טקסט</div>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            className="btn"
            disabled={!!busy || !props.hasProfile || props.posts.length < 3}
            onClick={async () => {
              const d = await run<{ text: string }>("analyze", "/api/generate", { action: "analyze" });
              if (d) setAnalysis(d.text);
            }}
          >
            {busy === "analyze" && <span className="spinner" />} ניתוח והצעות לשיפור
          </button>
          <button
            className="btn secondary small"
            disabled={!!busy}
            onClick={async () => {
              if (confirm("לנתק את העמוד? טיוטות מתוזמנות יישארו בפייסבוק.") && (await run("dc", "/api/meta", { action: "disconnect" })))
                router.refresh();
            }}
          >
            ניתוק
          </button>
        </div>
      </div>

      {!props.hasProfile && (
        <p className="notice">
          כדי לנתח ולשפר פוסטים צריך קודם פרופיל. <Link href="/app/onboarding">למילוי השאלון</Link>
        </p>
      )}
      {props.error && <p className="error">{props.error}</p>}
      {error && <p className="error">{error}</p>}

      {analysis && (
        <div className="card" style={{ borderColor: "var(--brand)" }}>
          <div className="result">{analysis}</div>
          <div className="result-actions">
            <CopyButton text={analysis} />
          </div>
        </div>
      )}

      {props.posts.length > 0 && (
        <div className="chips">
          {(["all", "facebook", "instagram"] as const).map((f) => (
            <button key={f} className={`chip ${filter === f ? "on" : ""}`} onClick={() => setFilter(f)}>
              {f === "all" ? "הכול" : f === "facebook" ? "פייסבוק" : "אינסטגרם"}
            </button>
          ))}
        </div>
      )}

      {shown.map((p) => {
        const score = p.likes + p.comments * 2;
        return (
          <div className="card" key={p.id}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 8 }}>
              <span className="small muted">
                {p.network === "facebook" ? "פייסבוק" : "אינסטגרם"} · {when(p.created)} ·{" "}
                <a href={p.url} target="_blank" rel="noreferrer">
                  לפוסט
                </a>
              </span>
              <span className="small">
                {p.likes} לייקים · {p.comments} תגובות{p.shares ? ` · ${p.shares} שיתופים` : ""}
              </span>
            </div>
            <div className="usage-bar" style={{ width: "100%", marginBottom: 12 }}>
              <span style={{ width: `${Math.round((score / best) * 100)}%` }} />
            </div>
            <div className="result" style={{ maxHeight: 220, overflow: "auto" }}>{p.text}</div>
            <div className="result-actions">
              <button
                className="btn secondary small"
                disabled={!!busy || !props.hasProfile}
                onClick={async () => {
                  const d = await run<{ text: string }>(`imp-${p.id}`, "/api/generate", { action: "improve", text: p.text });
                  if (d) setImproved((m) => ({ ...m, [p.id]: d.text }));
                }}
              >
                {busy === `imp-${p.id}` && <span className="spinner" />} גרסה משופרת
              </button>
            </div>
            {improved[p.id] && (
              <div style={{ marginTop: 16, paddingTop: 16, borderTop: "1px dashed var(--line)" }}>
                <p className="small" style={{ color: "var(--brand)", fontWeight: 600 }}>הגרסה המשופרת</p>
                <div className="result">{improved[p.id]}</div>
                <div className="result-actions">
                  <CopyButton text={improved[p.id]} />
                  <SaveDraftButton key={improved[p.id]} text={improved[p.id]} source="improve" />
                </div>
              </div>
            )}
          </div>
        );
      })}
      {!props.error && props.posts.length === 0 && <p className="muted">לא מצאנו פוסטים עם טקסט בעמוד.</p>}
    </div>
  );
}
