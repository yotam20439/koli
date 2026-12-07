import { redirect } from "next/navigation";
import { currentClient } from "@/lib/auth";
import { query } from "@/lib/db";
import { META_ENABLED, getConnection } from "@/lib/meta";
import { DraftsList, type DraftRow } from "./DraftsList";

export default async function DraftsPage() {
  const client = await currentClient();
  if (!client) redirect("/login");
  const drafts = await query<DraftRow>(
    `SELECT id, text, status, source, scheduled_at::text AS scheduled_at, to_char(created_at, 'DD/MM') AS created
     FROM drafts WHERE client_id = $1 ORDER BY (status = 'scheduled') DESC, created_at DESC LIMIT 200`,
    [client.id],
  );
  const conn = META_ENABLED ? await getConnection(client.id) : null;

  return (
    <>
      <div className="page-head">
        <div>
          <h1 style={{ fontSize: "1.8rem" }}>טיוטות</h1>
          <p className="muted" style={{ margin: 0 }}>
            פוסטים ששמרתם. אפשר לערוך, להעתיק, או לתזמן לעמוד הפייסבוק.
          </p>
        </div>
      </div>
      <DraftsList drafts={drafts} pageName={conn?.page_id ? conn.page_name : null} />
    </>
  );
}
