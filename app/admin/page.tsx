import { isAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import { DEMO_MODE } from "@/lib/ai";
import { Logo } from "../components/Logo";
import { AdminLogin, AdminPanel, type ClientRow, type LeadRow } from "./AdminPanel";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!(await isAdmin()))
    return (
      <main className="narrow" style={{ maxWidth: 420, paddingTop: 72 }}>
        <div className="center" style={{ marginBottom: 24 }}>
          <Logo />
        </div>
        <AdminLogin />
      </main>
    );

  const clients = await query<ClientRow>(`
    SELECT c.id, c.name, c.email, c.business_name, c.monthly_quota, c.active,
           to_char(c.created_at, 'DD/MM/YY') AS created,
           (p.client_id IS NOT NULL) AS has_profile,
           (SELECT COUNT(*) FROM generations g WHERE g.client_id = c.id AND g.created_at >= date_trunc('month', NOW()))::int AS used,
           (SELECT to_char(MAX(g.created_at), 'DD/MM/YY') FROM generations g WHERE g.client_id = c.id) AS last_used
    FROM clients c LEFT JOIN profiles p ON p.client_id = c.id
    ORDER BY c.created_at DESC`);
  const leads = await query<LeadRow>(`
    SELECT l.id, l.name, l.email, l.phone, l.business, l.message, to_char(l.created_at, 'DD/MM/YY') AS created,
           EXISTS (SELECT 1 FROM clients c WHERE c.email = lower(l.email)) AS converted
    FROM leads l ORDER BY l.created_at DESC LIMIT 200`);

  return (
    <>
      <header className="site-header">
        <div className="container">
          <Logo />
          <span className="muted">ניהול</span>
        </div>
      </header>
      <main className="app-main container">
        {DEMO_MODE && <p className="notice" style={{ marginBottom: 20 }}>המערכת במצב הדגמה: לא הוגדר ANTHROPIC_API_KEY.</p>}
        <AdminPanel clients={clients} leads={leads} />
      </main>
    </>
  );
}
