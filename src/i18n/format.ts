import { he } from "./he";

/** The lab is in Israel; the server (Vercel) runs in UTC, so times are always shown in this zone. */
export const TIME_ZONE = "Asia/Jerusalem";

const longDateFormat = new Intl.DateTimeFormat("he-IL", {
  timeZone: TIME_ZONE,
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const hourFormat = new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, hour: "numeric", hourCycle: "h23" });

/** e.g. "יום חמישי, 10 בדצמבר 2026". */
export function formatLongDate(date: Date): string {
  return longDateFormat.format(date);
}

/** The hour (0–23) on the clock in Israel at the given moment. */
export function hourInIsrael(date: Date): number {
  return Number(hourFormat.format(date));
}

export type GreetingPeriod = keyof typeof he.home.greetings;

/** 05–11 morning, 12–16 afternoon, 17–21 evening, 22–04 night. */
export function greetingPeriod(hour: number): GreetingPeriod {
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 22) return "evening";
  return "night";
}

/** "בוקר טוב" / "צהריים טובים" / … according to the time in Israel. */
export function greetingFor(date: Date): string {
  return he.home.greetings[greetingPeriod(hourInIsrael(date))];
}
