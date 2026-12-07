import { redirect } from "next/navigation";
import { currentClient } from "@/lib/auth";
import { getProfile } from "@/lib/db";
import { CalendarPlanner } from "./CalendarPlanner";

export default async function CalendarPage() {
  const client = await currentClient();
  if (!client) redirect("/login");
  if (!(await getProfile(client.id))) redirect("/app/onboarding");

  return (
    <>
      <div className="page-head">
        <div>
          <h1 style={{ fontSize: "1.8rem" }}>לוח תוכן חודשי</h1>
          <p className="muted" style={{ margin: 0 }}>
            12 רעיונות, 3 בשבוע. רק 2 מהם הצעות ישירות, כל השאר נותנים ערך.
          </p>
        </div>
      </div>
      <CalendarPlanner />
    </>
  );
}
