import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { CALENDAR_MIX, QUESTIONS, TEMPLATES, type Template } from "./content";
import type { Profile } from "./db";

export const DEMO_MODE = !process.env.ANTHROPIC_API_KEY;
const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5";

let client: Anthropic | null = null;
async function ask(system: string, user: string, maxTokens = 2000): Promise<string> {
  client ??= new Anthropic();
  const res = await client.messages.create({
    model: MODEL,
    max_tokens: maxTokens,
    // The profile is the same on every request, so cache it to cut input cost.
    system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
    messages: [{ role: "user", content: user }],
  });
  return res.content
    .map((b) => (b.type === "text" ? b.text : ""))
    .join("")
    .trim();
}

function between(text: string, start: string, end?: string) {
  const i = text.indexOf(start);
  if (i < 0) return "";
  const rest = text.slice(i + start.length);
  const j = end ? rest.indexOf(end) : -1;
  return (j >= 0 ? rest.slice(0, j) : rest).trim();
}

// ---------- 1. Profile ("the factory") ----------

const FACTORY_SYSTEM = `אתה אסטרטג תוכן ישראלי מנוסה. תפקידך: להפוך שאלון היכרות של עסק קטן לשני מסמכים שעוזר כתיבה ישתמש בהם.

כללים:
- כתוב בעברית.
- השתמש רק במה שכתוב בשאלון. אל תמציא מחירים, נתונים, הבטחות או המלצות.
- כשאתה מסיק משהו שלא נאמר במפורש, סמן אותו ב-[לבדיקה].
- את הקול למד בעיקר מהטקסטים לדוגמה, לא רק מהמילים שהלקוח בחר.

החזר בדיוק בפורמט הזה:
===קול===
(מדריך קול: טון, פנייה, אימוג'ים, אורך משפטים, מילים אהובות ואסורות, 3 מאפיינים בולטים מהדוגמאות, ו-2 משפטים לדוגמה שנשמעים בדיוק כמו העסק)
===עסק===
(תקציר עסק: מה עושים, שירותים בסדר עדיפות, לקוח אידיאלי וכאביו, שאלות נפוצות, המלצות אמיתיות בלבד, נושאים אסורים, ההנעה לפעולה הקבועה)`;

export async function buildProfile(answers: Record<string, string>) {
  const qa = QUESTIONS.map((q) => `### ${q.label}\n${answers[q.id]?.trim() || "(לא נענה)"}`).join("\n\n");
  if (DEMO_MODE) return demoProfile(answers);
  const out = await ask(FACTORY_SYSTEM, `שאלון ההיכרות:\n\n${qa}`, 3000);
  const voice = between(out, "===קול===", "===עסק===");
  const business = between(out, "===עסק===");
  if (!voice || !business) throw new Error("Profile generation returned an unexpected format");
  return { voice, business };
}

// ---------- 2. The writing assistant ----------

function assistantSystem(p: Profile) {
  const name = p.answers.business_name || "העסק";
  const templates = TEMPLATES.map((t) => `- ${t.name}: ${t.structure}`).join("\n");
  return `אתה כותב התוכן של ${name}.

## מדריך הקול
${p.voice}

## על העסק
${p.business}

## תבניות הפוסטים
${templates}

## כללים
- כתוב כמו בדוגמאות ובמדריך הקול. כשיש ספק, הדוגמאות קובעות.
- עברית מדוברת וטבעית, לא שיווקית. בלי "מהפכני", "הזדמנות של פעם בחיים" וקלישאות דומות.
- לעולם אל תמציא מחירים, תאריכים, הבטחות, נתונים או המלצות של לקוחות. אם חסר פרט, כתוב [להשלים: ...] במקומו.
- אל תיגע בנושאים האסורים שבתקציר העסק.
- פתיח חזק בשורה הראשונה, והנעה אחת לפעולה בסוף.`;
}

export async function writePosts(p: Profile, template: Template, topic: string, notes: string) {
  if (DEMO_MODE) return demoPosts(p, template, topic);
  const user = `כתוב פוסט לפי התבנית "${template.name}" (${template.structure}).
נושא: ${topic}
${notes ? `הערות: ${notes}\n` : ""}
כתוב 2 גרסאות שונות זו מזו בפתיח ובזווית. בסוף כל גרסה הוסף שורה אחת שמתחילה ב"רעיון לתמונה:".
הפרד בין הגרסאות בשורה שמכילה רק: ===גרסה===
אל תוסיף שום טקסט לפני הגרסה הראשונה או אחרי האחרונה.`;
  const out = await ask(assistantSystem(p), user);
  return out
    .split("===גרסה===")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 2);
}

export async function refinePost(p: Profile, text: string, instruction: string) {
  if (DEMO_MODE) return `${text}\n\n(גרסת הדגמה: כאן יופיע הפוסט אחרי השינוי "${instruction}")`;
  return ask(
    assistantSystem(p),
    `זה הפוסט:\n\n${text}\n\nהבקשה: ${instruction}\nהחזר רק את הפוסט המעודכן, בלי הסברים.`,
  );
}

export async function monthlyCalendar(p: Profile, monthLabel: string, notes: string) {
  const plan = CALENDAR_MIX.map(
    (week, i) => `שבוע ${i + 1}: ${week.map((id) => TEMPLATES.find((t) => t.id === id)!.name).join(", ")}`,
  ).join("\n");
  if (DEMO_MODE) return demoCalendar(monthLabel);
  return ask(
    assistantSystem(p),
    `הכן לוח תוכן לחודש ${monthLabel}: 12 רעיונות לפוסטים, לפי התמהיל הזה:
${plan}
${notes ? `אירועים והערות לחודש הזה: ${notes}\n` : ""}
לכל רעיון שורה אחת בפורמט: שבוע X | התבנית | הנושא הספציפי | ההנעה לפעולה
החזר רק את 12 השורות.`,
  );
}

// ---------- 3. Learning from the page's real posts ----------

export type PostForAnalysis = { network: string; text: string; created: string; likes: number; comments: number; shares?: number };

export async function analyzePosts(p: Profile, posts: PostForAnalysis[]) {
  if (DEMO_MODE) return demoAnalysis(posts.length);
  const list = posts
    .map(
      (x, i) =>
        `### פוסט ${i + 1} (${x.network}, ${x.created.slice(0, 10)}) · לייקים ${x.likes} · תגובות ${x.comments}${x.shares != null ? ` · שיתופים ${x.shares}` : ""}\n${x.text}`,
    )
    .join("\n\n");
  return ask(
    assistantSystem(p),
    `אלה הפוסטים האחרונים של העסק עם נתוני המעורבות שלהם:

${list}

כתוב ניתוח קצר ומעשי, בעברית, במבנה הזה:
## מה עובד
2–3 דפוסים שחוזרים בפוסטים עם המעורבות הגבוהה ביותר. ציין לאילו פוסטים אתה מתייחס.
## מה כדאי לשפר
3 שיפורים ספציפיים, כל אחד במשפט או שניים, עם דוגמה מתוך פוסט אמיתי.
## מה לנסות החודש
3 רעיונות לפוסטים חדשים שמבוססים על מה שעבד.

אל תמציא נתונים. אם יש מעט פוסטים או מעט מעורבות, אמור את זה ואל תסיק מסקנות חזקות.`,
    2500,
  );
}

export async function improvePost(p: Profile, text: string) {
  if (DEMO_MODE) return `${text}\n\n(גרסת הדגמה: כאן תופיע גרסה משופרת של הפוסט)`;
  return ask(
    assistantSystem(p),
    `זה פוסט שהעסק כבר פרסם:\n\n${text}\n\nכתוב גרסה משופרת שלו: פתיח חזק יותר, קול מדויק יותר לפי מדריך הקול, והנעה ברורה לפעולה. שמור על הרעיון ועל העובדות שבו.
החזר רק את הפוסט המשופר, בלי הסברים.`,
  );
}

// ---------- Demo mode (no API key): realistic placeholders, no cost ----------

function demoAnalysis(n: number) {
  return `(ניתוח הדגמה של ${n} פוסטים. עם מפתח API יופיע כאן ניתוח אמיתי.)

## מה עובד
- פוסטים שפותחים בשאלה מקבלים יותר תגובות.

## מה כדאי לשפר
- להוסיף הנעה ברורה לפעולה בסוף כל פוסט.

## מה לנסות החודש
- פוסט "מיתוס מול אמת" על השאלה הנפוצה ביותר.`;
}


function demoProfile(a: Record<string, string>) {
  const name = a.business_name || "העסק";
  return {
    voice: `(פרופיל הדגמה. עם מפתח API, המערכת תכתוב כאן מדריך קול אמיתי מתוך הדוגמאות שלך.)

טון: ${a.tone_words || "חם ומקצועי"}
פנייה ואימוג'ים: ${a.address || "פנייה ברבים, מעט אימוג'ים"} [לבדיקה]
משפטים קצרים, עברית מדוברת.
מילים: ${a.words || "[להשלים]"}`,
    business: `(פרופיל הדגמה)

${name}: ${a.what_we_do || ""}
שירותים: ${a.services || "[להשלים]"}
לקוח אידיאלי: ${a.ideal_client || "[להשלים]"}
נושאים אסורים: ${a.forbidden || "אין"}
הנעה לפעולה קבועה: שלחו הודעה בוואטסאפ [לבדיקה]`,
  };
}

function demoPosts(p: Profile, t: Template, topic: string) {
  const name = p.answers.business_name || "העסק";
  return [
    `(גרסת הדגמה 1 · ${t.name})\n\nרוב האנשים לא יודעים את זה על ${topic}.\n\nכאן יופיע פוסט אמיתי בקול של ${name}, לפי המבנה: ${t.structure}.\n\nרוצים לשמוע עוד? שלחו לנו הודעה.\n\nרעיון לתמונה: צילום מהעבודה היומיומית בעסק.`,
    `(גרסת הדגמה 2 · ${t.name})\n\nשאלה ששואלים אותנו כל שבוע: מה עם ${topic}?\n\nכאן תופיע גרסה שנייה, עם פתיח וזווית אחרים.\n\n[להשלים: פרט שחסר בפרופיל]\n\nרעיון לתמונה: תקריב על פרט קטן שמספר את הסיפור.`,
  ];
}

function demoCalendar(month: string) {
  return CALENDAR_MIX.flatMap((week, i) =>
    week.map((id) => {
      const t = TEMPLATES.find((x) => x.id === id)!;
      return `שבוע ${i + 1} | ${t.name} | (נושא לדוגמה ל${month}) | שלחו הודעה`;
    }),
  ).join("\n");
}
