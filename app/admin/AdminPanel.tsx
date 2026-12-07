"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export type ClientRow = {
  id: number;
  name: string;
  email: string;
  business_name: string;
  monthly_quota: number;
  active: boolean;
  created: string;
  has_profile: boolean;
  used: number;
  last_used: string | null;
};
export type LeadRow = {
  id: number;
  name: string;
  email: string;
  phone: string;
  business: string;
  message: string;
  created: string;
  converted: boolean;
};

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  return { ok: res.ok, data: await res.json().catch(() => ({})) };
}

export function AdminLogin() {
  const router = useRouter();
  const [error, setError] = useState("");
  return (
    <form
      className="card"
      onSubmit={async (e) => {
        e.preventDefault();
        const { ok, data } = await post("/api/admin/login", Object.fromEntries(new FormData(e.currentTarget)));
        if (ok) router.refresh();
        else setError(data.error || "שגיאה");
      }}
    >
      <h2>ניהול</h2>
      <div className="field">
        <label htmlFor="password">סיסמת ניהול</label>
        <input id="password" name="password" type="password" required dir="ltr" />
      </div>
      {error && <p className="error">{error}</p>}
      <button className="btn" style={{ marginTop: 16, width: "100%" }}>כניסה</button>
    </form>
  );
}

export function AdminPanel({ clients, leads }: { clients: ClientRow[]; leads: LeadRow[] }) {
  const router = useRouter();
  const [issued, setIssued] = useState<{ email: string; code: string } | null>(null);
  const [error, setError] = useState("");

  async function act(body: unknown) {
    setError("");
    const { ok, data } = await post("/api/admin/clients", body);
    if (!ok) return setError(data.error || "שגיאה");
    if (data.code) setIssued({ email: data.email, code: data.code });
    router.refresh();
  }

  const origin = typeof window !== "undefined" ? window.location.origin : "";

  return (
    <div className="stack">
      {issued && (
        <div className="card" style={{ borderColor: "var(--brand)" }}>
          <h3>קוד גישה עבור {issued.email}</h3>
          <div className="code-box">{issued.code}</div>
          <p className="small muted" style={{ marginTop: 12 }}>
            הקוד מוצג רק עכשיו. שלחו ללקוח: כתובת הכניסה {origin}/login, האימייל, והקוד.
          </p>
          <button className="btn secondary small" onClick={() => setIssued(null)}>סגירה</button>
        </div>
      )}
      {error && <p className="error">{error}</p>}

      <div className="card">
        <h3>לקוח חדש</h3>
        <form
          className="grid cols-4"
          style={{ alignItems: "end" }}
          onSubmit={(e) => {
            e.preventDefault();
            act(Object.fromEntries(new FormData(e.currentTarget)));
            e.currentTarget.reset();
          }}
        >
          <div>
            <label htmlFor="n">שם</label>
            <input id="n" name="name" required />
          </div>
          <div>
            <label htmlFor="e">אימייל</label>
            <input id="e" name="email" type="email" required dir="ltr" />
          </div>
          <div>
            <label htmlFor="q">מכסה חודשית</label>
            <input id="q" name="quota" type="number" defaultValue={60} min={1} />
          </div>
          <button className="btn">יצירה וקוד גישה</button>
        </form>
      </div>

      <div className="card">
        <h3>לקוחות ({clients.length})</h3>
        <div style={{ overflowX: "auto" }}>
          <table className="plain">
            <thead>
              <tr>
                <th>שם</th>
                <th>עסק</th>
                <th>אימייל</th>
                <th>פרופיל</th>
                <th>החודש</th>
                <th>שימוש אחרון</th>
                <th>סטטוס</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {clients.map((c) => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td>{c.business_name || "—"}</td>
                  <td dir="ltr" style={{ textAlign: "end" }}>{c.email}</td>
                  <td>{c.has_profile ? "מוכן" : "ממתין לשאלון"}</td>
                  <td>{c.used} / {c.monthly_quota}</td>
                  <td>{c.last_used ?? "—"}</td>
                  <td>{c.active ? "פעיל" : "מושהה"}</td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    <button className="btn secondary small" onClick={() => act({ resetId: c.id })}>קוד חדש</button>{" "}
                    <button className="btn secondary small" onClick={() => act({ toggleId: c.id })}>
                      {c.active ? "השהיה" : "הפעלה"}
                    </button>
                  </td>
                </tr>
              ))}
              {!clients.length && (
                <tr>
                  <td colSpan={8} className="muted">עדיין אין לקוחות.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h3>נרשמים לבטא ({leads.length})</h3>
        <div style={{ overflowX: "auto" }}>
          <table className="plain">
            <thead>
              <tr>
                <th>תאריך</th>
                <th>שם</th>
                <th>עסק</th>
                <th>קשר</th>
                <th>מה קשה להם</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {leads.map((l) => (
                <tr key={l.id}>
                  <td>{l.created}</td>
                  <td>{l.name}</td>
                  <td>{l.business}</td>
                  <td dir="ltr" style={{ textAlign: "end" }}>
                    {l.email}
                    {l.phone && <br />}
                    {l.phone}
                  </td>
                  <td className="muted" style={{ maxWidth: 280 }}>{l.message}</td>
                  <td>
                    {l.converted ? (
                      <span className="success small">לקוח</span>
                    ) : (
                      <button className="btn small" onClick={() => act({ name: l.name, email: l.email })}>
                        הפיכה ללקוח
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {!leads.length && (
                <tr>
                  <td colSpan={6} className="muted">עדיין אין נרשמים.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
