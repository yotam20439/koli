import { redirect } from "next/navigation";
import { currentClient } from "@/lib/auth";
import { getProfile } from "@/lib/db";
import { Questionnaire } from "./Questionnaire";

export default async function OnboardingPage() {
  const client = await currentClient();
  if (!client) redirect("/login");
  const profile = await getProfile(client.id);

  return (
    <div className="narrow" style={{ width: "min(760px, 100%)" }}>
      <h1 style={{ fontSize: "1.8rem" }}>{profile ? "עדכון השאלון" : `שלום ${client.name}, בואו נכיר`}</h1>
      <p className="muted">
        15 דקות, פעם אחת. מהתשובות המערכת בונה את הפרופיל שלכם: איך אתם מדברים ומה חשוב לעסק. הכי חשובה השאלה על
        הפוסטים לדוגמה.
      </p>
      {profile && (
        <p className="notice">שליחה מחדש תבנה את הפרופיל מאפס, ותחליף תיקונים ידניים שעשיתם בו.</p>
      )}
      <Questionnaire initial={profile?.answers ?? { business_name: client.business_name }} />
    </div>
  );
}
