"use client";
import { useRouter } from "next/navigation";
import { QUESTIONS } from "@/lib/content";
import { useAction } from "../useAction";

export function Questionnaire({ initial }: { initial: Record<string, string> }) {
  const router = useRouter();
  const { run, busy, error } = useAction();
  const sections = Array.from(new Set(QUESTIONS.map((q) => q.section)));

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    if (await run("save", "/api/onboarding", data)) router.push("/app/profile?new=1");
  }

  return (
    <form onSubmit={onSubmit}>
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
      <button className="btn" style={{ marginTop: 24 }} disabled={!!busy}>
        {busy && <span className="spinner" />}
        {busy ? "בונה את הפרופיל שלכם (עד דקה)..." : "בנו לי את הפרופיל"}
      </button>
    </form>
  );
}
