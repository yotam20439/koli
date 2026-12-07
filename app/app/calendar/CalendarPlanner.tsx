"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { MONTHS, TEMPLATES } from "@/lib/content";
import { useAction } from "../useAction";
import { CopyButton } from "../CopyButton";

type Idea = { week: string; template: string; topic: string; cta: string };

function parse(text: string): Idea[] {
  return text
    .split("\n")
    .map((l) => l.split("|").map((s) => s.trim()))
    .filter((p) => p.length >= 3)
    .map(([week, template, topic, cta = ""]) => ({ week, template, topic, cta }));
}

export function CalendarPlanner() {
  const options = useMemo(() => {
    const now = new Date();
    return [0, 1].map((k) => {
      const d = new Date(now.getFullYear(), now.getMonth() + k, 1);
      return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
    });
  }, []);
  const [month, setMonth] = useState(options[1]);
  const [notes, setNotes] = useState("");
  const [text, setText] = useState("");
  const { run, busy, error } = useAction();
  const ideas = parse(text);

  async function generate(e: React.FormEvent) {
    e.preventDefault();
    const data = await run<{ text: string }>("cal", "/api/generate", { action: "calendar", month, notes });
    if (data) setText(data.text);
  }

  return (
    <div className="stack">
      <form className="card" onSubmit={generate}>
        <div className="grid cols-2">
          <div className="field">
            <label htmlFor="month">לאיזה חודש?</label>
            <select id="month" value={month} onChange={(e) => setMonth(e.target.value)}>
              {options.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </div>
          <div className="field" style={{ marginTop: 0 }}>
            <label htmlFor="notes">
              מה קורה החודש?
              <span className="hint">חגים, מבצע, סדנה, עונה. לא חובה</span>
            </label>
            <input id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
        </div>
        {error && <p className="error" style={{ marginTop: 12 }}>{error}</p>}
        <button className="btn" style={{ marginTop: 18 }} disabled={!!busy}>
          {busy && <span className="spinner" />} {busy ? "מתכנן..." : "תכננו לי חודש"}
        </button>
      </form>

      {text && (
        <div className="card">
          {ideas.length ? (
            <table className="plain">
              <thead>
                <tr>
                  <th>שבוע</th>
                  <th>סוג</th>
                  <th>נושא</th>
                  <th>הנעה לפעולה</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {ideas.map((it, i) => {
                  const t = TEMPLATES.find((x) => it.template.includes(x.name));
                  const href = `/app?template=${t?.id ?? "tip"}&topic=${encodeURIComponent(it.topic)}`;
                  return (
                    <tr key={i}>
                      <td>{it.week}</td>
                      <td>{it.template}</td>
                      <td>{it.topic}</td>
                      <td className="muted">{it.cta}</td>
                      <td>
                        <Link href={href} className="btn secondary small">
                          לכתוב
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="result">{text}</div>
          )}
          <div className="result-actions">
            <CopyButton text={text} />
          </div>
        </div>
      )}
    </div>
  );
}
