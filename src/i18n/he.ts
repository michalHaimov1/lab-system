/** All Hebrew UI strings. Code refers to them by English keys. */
export const he = {
  app: {
    name: "מעבדת תיקונים",
    description: "מערכת ניהול למעבדת תיקון מכשירי חשמל",
    logoAlt: "הלוגו של מעבדת תיקונים",
  },
  nav: {
    label: "ניווט ראשי",
    home: "בית",
    repairs: "תיקונים",
    inventory: "מלאי",
    advertising: "פרסום",
    dashboard: "נתונים",
  },
  /** The four main areas of the system, as shown on the home page cards and page titles. */
  sections: {
    repairs: { title: "תיקונים", description: "מכשירים במעבדה" },
    inventory: { title: "מלאי חלקים", description: "חלקי חילוף ותנועות" },
    advertising: { title: "פרסום", description: "ערוצים וקמפיינים" },
    dashboard: { title: "נתונים", description: "הכנסות ורווחים" },
  },
  home: {
    greetings: {
      morning: "בוקר טוב",
      afternoon: "צהריים טובים",
      evening: "ערב טוב",
      night: "לילה טוב",
    },
    sectionsHeading: "אזורי המערכת",
  },
  comingSoon: {
    text: "האזור הזה עוד בבנייה ויתווסף בשלב הבא.",
    backHome: "חזרה לעמוד הבית",
  },
  auth: {
    loginTitle: "כניסה למערכת",
    username: "שם משתמש",
    password: "סיסמה",
    submit: "כניסה",
    submitting: "מתחבר…",
    logout: "התנתקות",
    accountOf: (name: string) => `החשבון של ${name}`,
    invalidCredentials: "שם המשתמש או הסיסמה שגויים",
    loginFailed: "לא ניתן להתחבר כרגע. נסו שוב בעוד רגע.",
    accountLocked: (minutes: number) =>
      `בגלל ניסיונות כניסה שגויים רבים החשבון ננעל זמנית. נסו שוב בעוד ${minutes === 1 ? "דקה" : `${minutes} דקות`}.`,
  },
  common: {
    loading: "טוען…",
  },
  /** Validation messages. Keys match the messages in the Zod schemas (modules/<module>/application). */
  validation: {
    required: "שדה חובה",
    usernameRequired: "יש להזין שם משתמש",
    passwordRequired: "יש להזין סיסמה",
    usernameFormat: "שם משתמש: 3–30 תווים באנגלית, ספרות או . _ -",
    passwordTooShort: "הסיסמה חייבת להכיל לפחות 10 תווים",
    tooLong: "הערך ארוך מדי",
    unknown: "ערך לא תקין",
  },
} as const;

type ValidationKey = keyof typeof he.validation;

/** Resolves a Zod message key such as "validation.usernameRequired" to Hebrew. */
export function validationMessage(key: string | undefined): string {
  const name = key?.startsWith("validation.") ? key.slice("validation.".length) : undefined;
  return name && name in he.validation ? he.validation[name as ValidationKey] : he.validation.unknown;
}
