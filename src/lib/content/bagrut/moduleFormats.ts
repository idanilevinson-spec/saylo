// The real structural shape of the English Bagrut (Israeli matriculation)
// exam — see docs/specs/bagrut-track.md §2 for the full source list and the
// distinction this spec insists on: a module's STRUCTURE (sections, point
// values, word counts, timing) is a public structural fact, verified here
// against the Ministry of Education's own exam archive plus corroborating
// third-party exam-prep guides. It is NOT the same thing as verified
// CONTENT — nothing in this file or sampleUnits.ts has been checked by a
// qualified English teacher, and nothing here is shown to a learner (see
// sampleUnits.ts's `reviewed` gate, same pattern as drills.ts in the
// Hebrew Pattern Coach).

export type BagrutModuleCode = "A" | "B" | "C" | "D" | "E" | "F" | "G";
export type BagrutStudyUnits = 3 | 4 | 5;

export interface BagrutModuleSection {
  nameHe: string;
  points: number;
  // Word count range for the passage (reading) or the required response
  // (writing) this section is built around, when the structure specifies one.
  wordCountRange?: [number, number];
  questionCount?: number;
  questionFormatsHe?: string[];
  notesHe?: string;
}

export interface BagrutModuleFormat {
  code: BagrutModuleCode;
  // Which study-unit tracks include this module. 3 יח"ל = A+B+C,
  // 4 יח"ל = C+D+E, 5 יח"ל = E+F+G.
  studyUnitTracks: BagrutStudyUnits[];
  percentOfFinalGrade?: number;
  timeMinutes?: number;
  sections: BagrutModuleSection[];
  // Set for the literature questionnaires: at school they have no written
  // exam at all, only a school grade. The sections describe the exam that
  // external examinees sit.
  schoolGradeHe?: string;
  // How our practice sets differ from the exam, said on every page that
  // offers them. Absent when they match.
  setsDifferHe?: string;
  // Passage length in our own sets, where it differs from the exam's.
  setsPassageWords?: [number, number];
  // false = structure not yet confirmed against a solid enough source; do
  // not build sample content for this module until it is.
  verified: boolean;
  sourceNotesHe: string;
}

const SCHOOL_GRADE_HE =
  "לתלמידי בית ספר אין בחינה כתובה בשאלון הזה: הציון ניתן בבית הספר, לפי תוכנית הספרות. הבחינה שמתוארת כאן היא לנבחנים אקסטרניים.";

export const BAGRUT_MODULE_FORMATS: Record<BagrutModuleCode, BagrutModuleFormat> = {
  A: {
    code: "A",
    studyUnitTracks: [3],
    timeMinutes: 75,
    sections: [
      {
        nameHe: "הבנת הנקרא",
        points: 100,
        wordCountRange: [180, 200],
        questionCount: 15,
        notesHe: "שני קטעים נפרדים, וזה האורך של כל אחד. מאז 2025 אין בשאלון הזה הבנת הנשמע.",
      },
    ],
    setsDifferHe: "הקטעים בערכות כאן ארוכים יותר מאשר בבחינה, 300 עד 350 מילים כל אחד, ולכן קחו יותר זמן. חלק ההאזנה שבהן הוא תרגול נוסף, כי בבחינה עצמה אין האזנה.",
    setsPassageWords: [300, 350],
    verified: true,
    sourceNotesHe:
      "משרד החינוך: חוברת 3 יח\"ל 2025 (שני קטעים של 180–200 מילים, 15 שאלות, 75 דק') ומכתב העדכונים מ-6.11.2024 (חלק ההאזנה הוסר). נבדק ב-27.12.2026. ראו docs/specs/bagrut-track.md §2.3.",
  },
  B: {
    code: "B",
    studyUnitTracks: [3],
    percentOfFinalGrade: 26,
    timeMinutes: 90,
    sections: [{ nameHe: "הבנת הנקרא", points: 100, wordCountRange: [250, 300], notesHe: "קטע אחד. אין בבחינה הזו כתיבה." }],
    schoolGradeHe: SCHOOL_GRADE_HE,
    setsDifferHe: "הקטעים בערכות כאן קצרים מעט מאשר בבחינה, 220 עד 260 מילים. מטלת הכתיבה הקצרה שבהן היא תרגול נוסף, כי בבחינה עצמה אין כתיבה.",
    setsPassageWords: [220, 260],
    verified: true,
    sourceNotesHe:
      "משרד החינוך: מידע לנבחנים אקסטרניים, נובמבר 2024 (16384: קטע של 250–300 מילים, 100 נק', 90 דק'), וחוברת 3 יח\"ל 2025 (16383: ציון בית ספרי בלבד). נבדק ב-27.12.2026. ראו docs/specs/bagrut-track.md §2.3.",
  },
  C: {
    code: "C",
    studyUnitTracks: [3, 4],
    timeMinutes: 90,
    sections: [
      { nameHe: "הבנת הנקרא", points: 70, wordCountRange: [280, 320] },
      { nameHe: "כתיבה", points: 30, wordCountRange: [70, 90] },
    ],
    verified: true,
    sourceNotesHe:
      "משך הבחינה וחלוקת הנקודות הוכרעו ב-2.10.2026 מול השאלון הרשמי הנוכחי בפועל (מועד חורף תשפ\"ו 2026, מספר שאלון 16382, ארכיון משרד החינוך). נקראו ונוצלו אך ורק עמודי ההוראות המנהליות (משך, נקודות, הנחיית אורך לחיבור), לא תוכן הבחינה עצמו. אורך קטע הקריאה (280–320 מילים) אושש ב-2.10.2026 מתוך כמה מדריכי הכנה של צד שלישי שמסכימים ביניהם (kidum.com, high-q.co.il ואחרים). לא מהבחינה האמיתית. נבדק גם מול מתווה ההקלות הרשמי של משרד החינוך למחזור הנוכחי (ynet/mako, 2026): לשוניות כמו אנגלית קיבלו תוספת ציון גורפת של 10%, בלי שינוי במבנה השאלון עצמו. אין סיכון שהמבנה המתועד כאן התיישן בעקבות ההקלות.",
  },
  D: {
    code: "D",
    studyUnitTracks: [4],
    timeMinutes: 90,
    sections: [
      { nameHe: "הבנת הנקרא", points: 70, notesHe: "קטע אחד של כ-300 מילים, שלא ראיתם קודם." },
      { nameHe: "כתיבה", points: 30, wordCountRange: [80, 100], notesHe: "כותבים בתגובה לקטע." },
    ],
    schoolGradeHe: SCHOOL_GRADE_HE,
    setsDifferHe:
      "הטקסטים בערכות כאן הם סיפור או שיר מקוריים, לתרגול ניתוח ספרותי, והם אינם תחליף ליצירות שלומדים בכיתה. בבחינה לאקסטרניים הקטע הוא תיאור או כתבה, ולא יצירה ספרותית.",
    verified: true,
    sourceNotesHe:
      "משרד החינוך: מידע לנבחנים אקסטרניים, נובמבר 2024 (16484: 70/30, קטע של כ-300 מילים, כתיבה של 80–100 מילים בתגובה לקטע, 90 דק'), וחוברת 4 יח\"ל 2025 (16483: ציון בית ספרי בלבד). נבדק ב-27.12.2026. ראו docs/specs/bagrut-track.md §2.3.",
  },
  E: {
    code: "E",
    studyUnitTracks: [4, 5],
    timeMinutes: 75,
    sections: [
      {
        nameHe: "הבנת הנקרא",
        points: 70,
        wordCountRange: [1, 400],
        questionCount: 9,
        questionFormatsHe: ["רב-ברירה", "שאלות פתוחות", "השלמת משפטים", "מארגן גרפי"],
        notesHe: "טקסט אחד בלבד, 8–10 שאלות.",
      },
      {
        nameHe: "אוצר מילים",
        points: 30,
        questionCount: 5,
        questionFormatsHe: ["השלמת משפטים", "רב-ברירה", "התאמה"],
        notesHe: "מתוך רשימות המילים הרשמיות (Core). אין בשאלון הזה כתיבה או האזנה, למרות שרבים חושבים שיש.",
      },
    ],
    verified: true,
    sourceNotesHe: "safotsheli.co.il, מדריך מודול E. ראו docs/specs/bagrut-track.md §2.1.",
  },
  F: {
    code: "F",
    studyUnitTracks: [5],
    timeMinutes: 90,
    sections: [
      { nameHe: "הבנת הנקרא", points: 60, wordCountRange: [400, 450] },
      { nameHe: "חיבור", points: 40, wordCountRange: [100, 120], notesHe: "כותבים בתגובה לקטע." },
    ],
    schoolGradeHe: SCHOOL_GRADE_HE,
    verified: true,
    sourceNotesHe:
      "משרד החינוך: מידע לנבחנים אקסטרניים, נובמבר 2024 (16584: 60/40, קטע של 400–450 מילים, כתיבה של 100–120 מילים בתגובה לקטע, 90 דק'), וחוברת 5 יח\"ל 2025 (16583: ציון בית ספרי בלבד). נבדק ב-27.12.2026. ראו docs/specs/bagrut-track.md §2.3.",
  },
  G: {
    code: "G",
    studyUnitTracks: [5],
    timeMinutes: 105,
    sections: [
      { nameHe: "הבנת הנקרא", points: 60, notesHe: "קטע ברמת קושי גבוהה יותר ואוצר מילים מתקדם יותר מאשר בשאלונים הקודמים." },
      {
        nameHe: "חיבור",
        points: 40,
        wordCountRange: [120, 140],
        notesHe: "סוגי חיבור אפשריים: תיאורי, דעה, ולעיתים נדירות מכתב רשמי.",
      },
    ],
    verified: true,
    sourceNotesHe:
      "jpostlite.co.il (מדריך ייעודי למודול G) + high-q.co.il (סקירה כללית). שני מקורות עצמאיים מסכימים על חלוקת 60/40 ועל 105 דק'. ראו docs/specs/bagrut-track.md §2.1.",
  },
};

export function getModuleFormat(code: BagrutModuleCode): BagrutModuleFormat {
  return BAGRUT_MODULE_FORMATS[code];
}

export function modulesForUnits(units: BagrutStudyUnits): BagrutModuleCode[] {
  return (Object.values(BAGRUT_MODULE_FORMATS) as BagrutModuleFormat[])
    .filter((m) => m.studyUnitTracks.includes(units))
    .map((m) => m.code);
}
