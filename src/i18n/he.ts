/** All Hebrew UI strings. Code refers to them by English keys. */
export const he = {
  app: {
    name: "מערכת ניהול מעבדה",
    description: "ניהול מעבדת תיקון מכשירי חשמל",
  },
  home: {
    greeting: "שלום",
    comingSoon: "המערכת בבנייה – בקרוב כאן יופיעו כל האזורים.",
  },
  auth: {
    loginTitle: "כניסה למערכת",
    username: "שם משתמש",
    password: "סיסמה",
    submit: "כניסה",
    submitting: "מתחבר…",
    logout: "התנתקות",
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
