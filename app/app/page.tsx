import { redirect } from "next/navigation";
import { currentClient } from "@/lib/auth";
import { getProfile } from "@/lib/db";
import { PostWriter } from "./PostWriter";

export default async function WritePage({ searchParams }: { searchParams: Promise<{ topic?: string; template?: string }> }) {
  const client = await currentClient();
  if (!client) redirect("/login");
  const profile = await getProfile(client.id);
  if (!profile) redirect("/app/onboarding");
  const sp = await searchParams;

  return (
    <>
      <div className="page-head">
        <div>
          <h1 style={{ fontSize: "1.8rem" }}>כתיבת פוסט</h1>
          <p className="muted" style={{ margin: 0 }}>בוחרים סוג, כותבים נושא בכמה מילים, ומקבלים שתי גרסאות.</p>
        </div>
      </div>
      <PostWriter initialTopic={sp.topic ?? ""} initialTemplate={sp.template ?? "tip"} />
    </>
  );
}
