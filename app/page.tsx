import Link from "next/link";
import { Logo } from "./components/Logo";
import { LeadForm } from "./components/LeadForm";
import { PRODUCT_NAME, PRODUCT_TAGLINE, TEMPLATES } from "@/lib/content";

const SAMPLE_GENERIC = `🌟 רוצים להרגיש טוב יותר? 🌟

פילאטיס הוא הדרך המושלמת לחזק את הגוף ולשפר את איכות החיים! הצטרפו אלינו עוד היום ותגלו עולם חדש של בריאות ואיכות! 💪✨

#פילאטיס #בריאות #כושר`;

const SAMPLE_KOLI = `"אני לא גמישה מספיק בשביל פילאטיס."

את המשפט הזה אנחנו שומעות כמעט מכל מתאמנת חדשה. ובדיוק בגלל זה כדאי להתחיל.

גמישות היא לא תנאי כניסה, היא משהו שבונים. בשיעור הראשון אף אחת לא נוגעת באצבעות הרגליים, וזה בסדר גמור.

רוצה לנסות? שלחי לנו הודעה ונשמור לך מקום בשיעור ניסיון.`;

export default function Home() {
  return (
    <>
      <header className="site-header">
        <div className="container">
          <Logo />
          <nav className="nav">
            <a href="#how" className="hide-sm">איך זה עובד</a>
            <a href="#pricing" className="hide-sm">מחיר</a>
            <Link href="/login">כניסה</Link>
            <a href="#join" className="btn small">הצטרפות לבטא</a>
          </nav>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="container">
            <span className="badge">בטא פתוחה לעסקים קטנים</span>
            <h1>{PRODUCT_TAGLINE}.<br />חודש של פוסטים בשעתיים.</h1>
            <p className="lead">
              {PRODUCT_NAME} הוא עוזר כתיבה שלומד את העסק שלך ואת הדרך שבה את/ה מדבר/ת, וכותב פוסטים שנשמעים כמוך. לא כמו
              עוד טקסט של בינה מלאכותית.
            </p>
            <div className="actions">
              <a href="#join" className="btn">אני רוצה לנסות</a>
              <a href="#example" className="btn secondary">לראות דוגמה</a>
            </div>
          </div>
        </section>

        <section className="section alt">
          <div className="container grid cols-3">
            <div>
              <h3>יושבים מול דף ריק</h3>
              <p className="muted">יודעים שצריך לפרסם, אבל כל פוסט לוקח ערב שלם, ובסוף לא מפרסמים.</p>
            </div>
            <div>
              <h3>ChatGPT כותב כמו כולם</h3>
              <p className="muted">ניסיתם, וקיבלתם טקסט גנרי עם אימוג'ים וסימני קריאה שאף אחד לא מאמין לו.</p>
            </div>
            <div>
              <h3>סוכנות זה יקר</h3>
              <p className="muted">ומישהו מבחוץ עדיין לא מכיר את הלקוחות שלכם כמו שאתם מכירים.</p>
            </div>
          </div>
        </section>

        <section className="section" id="how">
          <div className="container">
            <h2 className="center">איך זה עובד</h2>
            <p className="center muted" style={{ marginBottom: 32 }}>שלושה צעדים, ואחר כך רק לוחצים.</p>
            <div className="grid cols-3">
              <div className="card">
                <div className="step-num">1</div>
                <h3>ממלאים שאלון של 15 דקות</h3>
                <p className="muted">על העסק, הלקוחות, ו-3–5 פוסטים שכתבתם ואתם אוהבים. מהם המערכת לומדת את הקול שלכם.</p>
              </div>
              <div className="card">
                <div className="step-num">2</div>
                <h3>{PRODUCT_NAME} בונה את הפרופיל שלכם</h3>
                <p className="muted">מדריך קול ותקציר עסק, שאפשר לקרוא ולתקן. זה המוח שכותב בשבילכם מעכשיו.</p>
              </div>
              <div className="card">
                <div className="step-num">3</div>
                <h3>בוחרים נושא ומקבלים פוסט</h3>
                <p className="muted">שתי גרסאות לבחירה, כפתורים לקצר, לשנות טון או פתיח, ולוח תוכן לחודש שלם.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="section alt" id="example">
          <div className="container">
            <h2 className="center">אותו נושא, שתי תוצאות</h2>
            <p className="center muted" style={{ marginBottom: 32 }}>דוגמה להמחשה: סטודיו לפילאטיס, פוסט מסוג "מיתוס מול אמת".</p>
            <div className="compare">
              <div className="card">
                <p className="small muted">כלי AI כללי</p>
                <div className="post-sample">{SAMPLE_GENERIC}</div>
              </div>
              <div className="card" style={{ borderColor: "var(--brand)" }}>
                <p className="small" style={{ color: "var(--brand)", fontWeight: 600 }}>{PRODUCT_NAME}, בקול של הסטודיו</p>
                <div className="post-sample">{SAMPLE_KOLI}</div>
              </div>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <h2 className="center">מה מקבלים</h2>
            <div className="grid row-4" style={{ marginTop: 32 }}>
              <div className="card">
                <h3>{TEMPLATES.length} סוגי פוסטים מוכנים</h3>
                <p className="muted">{TEMPLATES.map((t) => t.name).join(" · ")}</p>
              </div>
              <div className="card">
                <h3>לוח תוכן חודשי</h3>
                <p className="muted">12 רעיונות לפוסטים בתמהיל נכון: הרבה ערך, מעט מכירה, ומותאם לאירועים ולעונה שלכם.</p>
              </div>
              <div className="card">
                <h3>בלי המצאות</h3>
                <p className="muted">המערכת לא ממציאה מחירים, הבטחות או המלצות. כשחסר פרט, היא מסמנת אותו להשלמה.</p>
              </div>
              <div className="card">
                <h3>מחובר לעמוד שלכם</h3>
                <p className="muted">קורא את הפוסטים בפייסבוק ובאינסטגרם, מראה מה עבד, משפר, ומתזמן לפייסבוק באישורכם.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="section alt" id="pricing">
          <div className="narrow center">
            <h2>מחיר</h2>
            <div className="card" style={{ marginTop: 24 }}>
              <p className="badge">בטא</p>
              <p className="price">חינם בתקופת הבטא</p>
              <p className="muted">בתמורה למשוב כן על מה שעובד ומה לא. מספר המקומות מוגבל.</p>
              <p className="small muted">אחרי הבטא: מנוי חודשי במחיר קבוע, בלי חיובים משתנים ובלי הפתעות.</p>
              <a href="#join" className="btn">שמרו לי מקום</a>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="narrow">
            <h2>שאלות נפוצות</h2>
            <details>
              <summary>אני צריך/ה לדעת להשתמש ב-AI?</summary>
              <p className="muted">לא. בוחרים סוג פוסט, כותבים נושא בכמה מילים ולוחצים. כל השאר קורה מאחורי הקלעים.</p>
            </details>
            <details>
              <summary>במה זה שונה מ-ChatGPT?</summary>
              <p className="muted">ChatGPT לא מכיר את העסק שלכם ומתחיל מאפס בכל פעם. {PRODUCT_NAME} עובד מתוך פרופיל קבוע של העסק והקול שלכם, ומבנים שהוכחו בעבודה עם עסקים קטנים.</p>
            </details>
            <details>
              <summary>זה מפרסם בשבילי ברשתות?</summary>
              <p className="muted">
                רק כשאתם מאשרים. אפשר לחבר את עמוד הפייסבוק ולתזמן אליו פוסט מוכן בלחיצה, או להעתיק ולפרסם בעצמכם. שום דבר לא
                יוצא בלי אישור שלכם.
              </p>
            </details>
            <details>
              <summary>מה קורה עם המידע שלי?</summary>
              <p className="muted">המידע משמש רק כדי לכתוב בשבילכם. אל תכניסו לשאלון פרטים אישיים של לקוחות.</p>
            </details>
          </div>
        </section>

        <section className="section alt" id="join">
          <div className="narrow">
            <h2 className="center">הצטרפות לבטא</h2>
            <p className="center muted" style={{ marginBottom: 24 }}>השאירו פרטים ונחזור אליכם עם קוד גישה.</p>
            <LeadForm />
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container" style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <span>© {new Date().getFullYear()} {PRODUCT_NAME}</span>
          <Link href="/login">כניסה למערכת</Link>
        </div>
      </footer>
    </>
  );
}
