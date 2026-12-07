import { redirect } from "next/navigation";
import { currentClient } from "@/lib/auth";
import { usedThisMonth } from "@/lib/db";
import { DEMO_MODE } from "@/lib/ai";
import { Logo } from "../components/Logo";
import { AppNav } from "./AppNav";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const client = await currentClient();
  if (!client) redirect("/login");
  const used = await usedThisMonth(client.id);
  const pct = Math.min(100, Math.round((used / client.monthly_quota) * 100));

  return (
    <>
      <header className="site-header">
        <div className="container">
          <Logo href="/app" />
          <AppNav />
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div className="usage" title="יצירות החודש">
              {used} / {client.monthly_quota} החודש
              <div className="usage-bar">
                <span style={{ width: `${pct}%` }} />
              </div>
            </div>
            <form action="/api/logout" method="post">
              <button className="btn secondary small">יציאה</button>
            </form>
          </div>
        </div>
      </header>
      <main className="app-main container">
        {DEMO_MODE && (
          <p className="notice" style={{ marginBottom: 24 }}>
            מצב הדגמה: לא הוגדר מפתח API, אז הטקסטים הם דוגמאות קבועות. כל השאר עובד כרגיל.
          </p>
        )}
        {children}
      </main>
    </>
  );
}
