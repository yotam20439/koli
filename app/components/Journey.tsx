// Infographic: the path from a blank page to a finished post. Pure HTML/CSS, RTL, responsive.

const icon = {
  form: (
    <path d="M9 4h6v3H9zM7 5H5v15h14V5h-2M8 11h8M8 15h5" />
  ),
  voice: (
    <path d="M4 12h1M7 9v6M10 6v12M13 9v6M16 7v10M19 11v2" />
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="4" />
      <path d="M12 12l6-6M15 6h3v3" />
    </>
  ),
  versions: (
    <>
      <rect x="4" y="6" width="10" height="13" rx="2" />
      <path d="M8 6V4h10a2 2 0 0 1 2 2v11h-6M7 11h4M7 14h4" />
    </>
  ),
  publish: (
    <>
      <rect x="4" y="5" width="16" height="15" rx="2" />
      <path d="M4 10h16M9 3v4M15 3v4M9 15l2 2 4-4" />
    </>
  ),
};

const STEPS = [
  { key: "form", title: "שאלון היכרות", text: "על העסק, הלקוחות, ו-3–5 פוסטים שאתם אוהבים", chip: "15 דקות" },
  { key: "voice", title: "פרופיל הקול", text: "המערכת לומדת איך אתם מדברים ומה חשוב לעסק", chip: "עד דקה" },
  { key: "target", title: "סוג ונושא", text: "בוחרים אחד מ-8 סוגי פוסטים וכותבים נושא בכמה מילים", chip: "בחירה אחת" },
  { key: "versions", title: "שתי גרסאות וליטוש", text: "קצר יותר, פחות רשמי, פתיח אחר: בלחיצה", chip: "בלחיצה" },
  { key: "publish", title: "פרסום", text: "מעתיקים, או מתזמנים לעמוד הפייסבוק באישורכם", chip: "באישורכם" },
] as const;

export function Journey() {
  return (
    <figure className="journey" aria-label="הדרך לפוסט: שלב היכרות חד-פעמי ושלושה צעדים בכל פוסט">
      <div className="journey-phases" aria-hidden>
        <div className="phase once">
          <span>פעם אחת</span>
        </div>
        <div className="phase every">
          <span>בכל פוסט</span>
        </div>
      </div>
      <ol className="journey-steps">
        {STEPS.map((s, i) => (
          <li key={s.key} className={i < 2 ? "once" : "every"}>
            <div className="journey-icon">
              <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                {icon[s.key]}
              </svg>
              <span className="journey-num">{i + 1}</span>
            </div>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
            <span className="journey-chip">{s.chip}</span>
          </li>
        ))}
      </ol>
      <figcaption className="journey-result">
        <span className="journey-result-mark" aria-hidden>✓</span>
        פוסט שנשמע כמוכם. אחרי ההיכרות, כל פוסט הבא הוא רק שלושת הצעדים האחרונים.
      </figcaption>
    </figure>
  );
}
