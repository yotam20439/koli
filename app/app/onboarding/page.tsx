import { redirect } from "next/navigation";
import { currentClient } from "@/lib/auth";
import { getProfile, query } from "@/lib/db";
import { Questionnaire } from "./Questionnaire";

export default async function OnboardingPage() {
  const client = await currentClient();
  if (!client) redirect("/login");
  const profile = await getProfile(client.id);
  const draft = (
    await query<{ answers: Record<string, string>; saved: string }>(
      "SELECT answers, updated_at::text AS saved FROM questionnaire_drafts WHERE client_id = $1",
      [client.id],
    )
  )[0];

  return (
    <div className="narrow" style={{ width: "min(760px, 100%)" }}>
      <h1 style={{ fontSize: "1.8rem" }}>{profile ? "עדכון השאלון" : `שלום ${client.name}, בואו נכיר`}</h1>
      <p className="muted">
        15 דקות, פעם אחת. מהתשובות המערכת בונה את הפרופיל שלכם: איך אתם מדברים ומה חשוב לעסק. הכי חשובה השאלה על
        הפוסטים לדוגמה.
      </p>
      {draft && (
        <p className="notice" style={{ marginBottom: 8 }}>
          ממשיכים מאיפה שעצרתם: התשובות נשמרו{" "}
          {new Date(draft.saved).toLocaleString("he-IL", { dateStyle: "short", timeStyle: "short" })}.
        </p>
      )}
      {profile && (
        <p className="notice">שליחה מחדש תבנה את הפרופיל מאפס, ותחליף תיקונים ידניים שעשיתם בו.</p>
      )}
      <Questionnaire initial={draft?.answers ?? profile?.answers ?? { business_name: client.business_name }} />
    </div>
  );
}
