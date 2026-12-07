import Link from "next/link";
import { redirect } from "next/navigation";
import { currentClient } from "@/lib/auth";
import { getProfile } from "@/lib/db";
import { ProfileEditor } from "./ProfileEditor";

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ new?: string }> }) {
  const client = await currentClient();
  if (!client) redirect("/login");
  const profile = await getProfile(client.id);
  if (!profile) redirect("/app/onboarding");
  const isNew = (await searchParams).new === "1";

  return (
    <>
      <div className="page-head">
        <div>
          <h1 style={{ fontSize: "1.8rem" }}>הפרופיל שלי</h1>
          <p className="muted" style={{ margin: 0 }}>
            לפי שני המסמכים האלה נכתב כל פוסט. אפשר לתקן אותם חופשי.
          </p>
        </div>
        <Link href="/app/onboarding" className="btn secondary small">
          מילוי השאלון מחדש
        </Link>
      </div>
      {isNew && (
        <p className="notice" style={{ marginBottom: 20 }}>
          הפרופיל מוכן. עברו עליו ותקנו כל מה שלא מדויק, במיוחד שורות שמסומנות [לבדיקה]. אחר כך לכתיבת הפוסט הראשון.
        </p>
      )}
      <ProfileEditor voice={profile.voice} business={profile.business} />
    </>
  );
}
