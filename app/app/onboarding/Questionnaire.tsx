"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { QUESTIONS } from "@/lib/content";
import { useAction } from "../useAction";

type SaveState = { status: "idle" | "saving" | "saved" | "error"; at?: string };

export function Questionnaire({ initial }: { initial: Record<string, string> }) {
  const router = useRouter();
  const { run, busy, error } = useAction();
  const formRef = useRef<HTMLFormElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSaved = useRef(JSON.stringify(initial));
  const [save, setSave] = useState<SaveState>({ status: "idle" });
  const [parked, setParked] = useState(false);
  const sections = Array.from(new Set(QUESTIONS.map((q) => q.section)));

  const answers = () => Object.fromEntries(new FormData(formRef.current!)) as Record<string, string>;

  /** Saves to the server only when something changed since the last save. */
  async function saveDraft() {
    if (!formRef.current) return true;
    const data = answers();
    const json = JSON.stringify(data);
    if (json === lastSaved.current) return true;
    setSave({ status: "saving" });
    try {
      const res = await fetch("/api/onboarding/draft", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: json,
        keepalive: true,
      });
      if (!res.ok) throw new Error();
      lastSaved.current = json;
      setSave({ status: "saved", at: new Date().toLocaleTimeString("he-IL", { hour: "2-digit", minute: "2-digit" }) });
      return true;
    } catch {
      setSave({ status: "error" });
      return false;
    }
  }

  // Autosave 2 seconds after the last keystroke.
  function onChange() {
    setParked(false);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(saveDraft, 2000);
  }

  // Last-chance save when leaving the page or switching tabs.
  useEffect(() => {
    const flush = () => {
      if (document.visibilityState === "hidden") saveDraft();
    };
    document.addEventListener("visibilitychange", flush);
    window.addEventListener("pagehide", flush);
    return () => {
      document.removeEventListener("visibilitychange", flush);
      window.removeEventListener("pagehide", flush);
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (timer.current) clearTimeout(timer.current);
    await saveDraft(); // keep the answers even if profile generation fails
    if (await run("save", "/api/onboarding", answers())) router.push("/app/profile?new=1");
  }

  const answered = QUESTIONS.filter((q) => (initial[q.id] ?? "").trim()).length;

  return (
    <form ref={formRef} onSubmit={onSubmit} onChange={onChange}>
      {sections.map((s) => (
        <div key={s}>
          <p className="section-title">{s}</p>
          <div className="card">
            {QUESTIONS.filter((q) => q.section === s).map((q) => (
              <div className="field" key={q.id}>
                <label htmlFor={q.id}>
                  {q.label}
                  {q.required && <span style={{ color: "var(--brand)" }}> *</span>}
                  {q.hint && <span className="hint">{q.hint}</span>}
                </label>
                {q.long ? (
                  <textarea
                    id={q.id}
                    name={q.id}
                    required={q.required}
                    defaultValue={initial[q.id] ?? ""}
                    style={q.id === "examples" ? { minHeight: 220 } : undefined}
                  />
                ) : (
                  <input id={q.id} name={q.id} required={q.required} defaultValue={initial[q.id] ?? ""} />
                )}
              </div>
            ))}
          </div>
        </div>
      ))}

      {error && <p className="error" style={{ marginTop: 16 }}>{error}</p>}
      {parked && (
        <p className="success" style={{ marginTop: 16 }}>
          התשובות נשמרו. אפשר לסגור את הדף; בפעם הבאה שתיכנסו, השאלון ייפתח בדיוק מאיפה שעצרתם.
        </p>
      )}

      <div className="questionnaire-bar">
        <span className="small muted" aria-live="polite">
          {save.status === "saving" && "שומר..."}
          {save.status === "saved" && `נשמר ${save.at}`}
          {save.status === "error" && <span className="error">השמירה נכשלה, נסו שוב</span>}
          {save.status === "idle" && (answered ? `${answered} מתוך ${QUESTIONS.length} שאלות כבר מולאו` : "התשובות נשמרות אוטומטית")}
        </span>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button
            type="button"
            className="btn secondary"
            disabled={!!busy || save.status === "saving"}
            onClick={async () => {
              if (timer.current) clearTimeout(timer.current);
              if (await saveDraft()) setParked(true);
            }}
          >
            שמירה והמשך אחר כך
          </button>
          <button className="btn" disabled={!!busy}>
            {busy && <span className="spinner" />}
            {busy ? "בונה את הפרופיל שלכם (עד דקה)..." : "בנו לי את הפרופיל"}
          </button>
        </div>
      </div>
    </form>
  );
}
