import { redirect } from "next/navigation";
import { currentClient } from "@/lib/auth";
import { getProfile } from "@/lib/db";
import { META_ENABLED, MetaError, facebookPosts, getConnection, instagramPosts, listPages, type SocialPost } from "@/lib/meta";
import { ConnectPanel, PagePicker, PostsView } from "./PagePosts";

const MESSAGES: Record<string, string> = {
  disabled: "החיבור לפייסבוק עוד לא הופעל במערכת. נעדכן כשהוא זמין.",
  denied: "החיבור בוטל. אפשר לנסות שוב מתי שרוצים.",
  state: "החיבור לא הושלם מסיבות אבטחה. נסו שוב.",
  nopages: "לא מצאנו עמודים שאתם מנהלים. ודאו שבחרתם את העמוד במסך ההרשאות של פייסבוק.",
  failed: "החיבור נכשל. נסו שוב בעוד רגע.",
};

export default async function PagePostsPage({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const client = await currentClient();
  if (!client) redirect("/login");
  const sp = await searchParams;
  const hasProfile = Boolean(await getProfile(client.id));
  const conn = META_ENABLED ? await getConnection(client.id) : null;

  const head = (
    <div className="page-head">
      <div>
        <h1 style={{ fontSize: "1.8rem" }}>העמוד שלי</h1>
        <p className="muted" style={{ margin: 0 }}>
          הפוסטים שכבר פרסמתם בפייסבוק ובאינסטגרם, ניתוח של מה עובד, וגרסאות משופרות.
        </p>
      </div>
    </div>
  );
  const notice = sp.error ? <p className="error" style={{ marginBottom: 16 }}>{MESSAGES[sp.error] ?? MESSAGES.failed}</p> : null;

  if (!META_ENABLED || !conn) {
    return (
      <>
        {head}
        {notice}
        <ConnectPanel enabled={META_ENABLED} />
      </>
    );
  }

  if (!conn.page_id) {
    let pages: { id: string; name: string; ig?: string }[] = [];
    let error = "";
    try {
      pages = (await listPages(conn.user_token)).map((p) => ({ id: p.id, name: p.name, ig: p.ig?.username }));
    } catch (e) {
      error = e instanceof MetaError ? e.message : "לא הצלחנו לטעון את העמודים";
    }
    return (
      <>
        {head}
        {error ? <p className="error">{error}</p> : <PagePicker pages={pages} />}
        {error && <ConnectPanel enabled />}
      </>
    );
  }

  let posts: SocialPost[] = [];
  let error = "";
  try {
    const [fb, ig] = await Promise.all([facebookPosts(conn), instagramPosts(conn)]);
    posts = [...fb, ...ig].sort((a, b) => b.created.localeCompare(a.created));
  } catch (e) {
    error = e instanceof MetaError ? e.message : "לא הצלחנו לטעון את הפוסטים";
  }

  return (
    <>
      {head}
      {sp.connected && <p className="success" style={{ marginBottom: 16 }}>העמוד חובר.</p>}
      <PostsView
        pageName={conn.page_name ?? ""}
        igUsername={conn.ig_username}
        posts={posts}
        error={error}
        hasProfile={hasProfile}
      />
    </>
  );
}
