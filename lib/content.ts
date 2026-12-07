// Shared product content: name, questionnaire, post templates, refine actions.
// Change PRODUCT_NAME to rebrand the whole site.

export const PRODUCT_NAME = "קולי";
export const PRODUCT_TAGLINE = "הקול של העסק שלך, בכל פוסט";

export type Question = {
  id: string;
  section: string;
  label: string;
  hint?: string;
  long?: boolean;
  required?: boolean;
};

export const QUESTIONS: Question[] = [
  { id: "business_name", section: "העסק", label: "מה שם העסק?", required: true },
  { id: "what_we_do", section: "העסק", label: "מה אתם עושים, במשפט אחד?", required: true },
  { id: "services", section: "העסק", label: "אילו שירותים או מוצרים הכי חשוב לכם למכור בחודשים הקרובים?", long: true, required: true },
  { id: "difference", section: "העסק", label: "מה מבדיל אתכם ממתחרים?", hint: "גם דברים קטנים: זמינות, יחס, ניסיון", long: true },
  { id: "ideal_client", section: "הלקוחות", label: "תארו את הלקוח האידיאלי: מי הוא, מה מטריד אותו, למה הוא מגיע אליכם?", long: true, required: true },
  { id: "faq", section: "הלקוחות", label: "אילו 3 שאלות לקוחות שואלים אתכם הכי הרבה?", long: true },
  { id: "testimonials", section: "הלקוחות", label: "מה לקוחות מרוצים אומרים עליכם?", hint: "ציטוטים אמיתיים בלבד, אם יש", long: true },
  { id: "tone_words", section: "הקול", label: "3 מילים שמתארות איך אתם מדברים", hint: "למשל: חם, מקצועי, הומוריסטי, ישיר", required: true },
  { id: "address", section: "הקול", label: "פנייה ואימוג'ים", hint: "פנייה בזכר, נקבה, רבים או ניטרלית? אימוג'ים: הרבה, מעט, בלי?" },
  { id: "words", section: "הקול", label: "מילים או ביטויים שאתם אוהבים, ומילים שאסור להשתמש בהן", long: true },
  { id: "examples", section: "הקול", label: "הדביקו 3–5 פוסטים או טקסטים שכתבתם ואתם אוהבים", hint: "זה הדבר הכי חשוב בשאלון: מכאן המערכת לומדת את הקול שלכם", long: true, required: true },
  { id: "channels", section: "התוכן", label: "באילו רשתות אתם מפרסמים, וכמה פעמים בשבוע הייתם רוצים?" },
  { id: "forbidden", section: "התוכן", label: "נושאים או טענות שאסור לגעת בהם", hint: "למשל הבטחות תוצאה במקצועות בריאות וטיפול", long: true },
  { id: "events", section: "התוכן", label: "אירועים, עונות או מבצעים קרובים שכדאי לתכנן סביבם", long: true },
];

export type Template = { id: string; name: string; structure: string; when: string };

export const TEMPLATES: Template[] = [
  { id: "tip", name: "טיפ מקצועי", structure: "בעיה נפוצה ← טיפ אחד ברור ← למה זה עובד ← הנעה לפעולה", when: "בונה אמון" },
  { id: "myth", name: "מיתוס מול אמת", structure: "\"רוב האנשים חושבים ש...\" ← האמת ← מה לעשות במקום", when: "מושך תגובות ושיתופים" },
  { id: "story", name: "סיפור לקוח", structure: "המצב לפני ← מה עשינו ← התוצאה (רק סיפור אמיתי ומאושר)", when: "מכירה בלי למכור" },
  { id: "bts", name: "מאחורי הקלעים", structure: "רגע מהיום-יום ← מה הוא מלמד על הגישה שלנו", when: "מקרב ומאניש את העסק" },
  { id: "faq", name: "שאלה נפוצה", structure: "השאלה במילים של הלקוח ← תשובה קצרה ← הפניה לשיחה", when: "חוסך זמן במענה פרטי" },
  { id: "offer", name: "הצעה או מבצע", structure: "למי זה ← מה מקבלים ← עד מתי ← איך נרשמים", when: "פעם-פעמיים בחודש" },
  { id: "before_after", name: "לפני ואחרי", structure: "המצב לפני ← אחרי ← מה עשה את ההבדל", when: "עסקים עם תוצאה נראית" },
  { id: "opinion", name: "דעה אישית", structure: "עמדה ברורה על משהו בתחום ← נימוק ← \"ומה אתם חושבים?\"", when: "בונה בידול, מעורר שיח" },
];

export const REFINES = [
  { id: "shorter", label: "קצר יותר", instruction: "קצר את הפוסט בערך בחצי, בלי לאבד את הרעיון המרכזי." },
  { id: "casual", label: "פחות רשמי", instruction: "כתוב אותו בטון יותר יומיומי ושיחתי, כמו הודעה לחבר." },
  { id: "hook", label: "פתיח אחר", instruction: "החלף את השורה הראשונה בפתיח חזק ומפתיע יותר. שאר הפוסט נשאר." },
  { id: "cta", label: "הנעה חזקה יותר", instruction: "חזק את ההנעה לפעולה בסוף, שתהיה ברורה וספציפית." },
];

export const MONTHS = ["ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני", "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"];

/** Weekly mix for a 12-post month: 3 posts a week, only 2 direct offers. */
export const CALENDAR_MIX = [
  ["tip", "bts", "faq"],
  ["myth", "story", "offer"],
  ["tip", "opinion", "before_after"],
  ["faq", "bts", "offer"],
];
