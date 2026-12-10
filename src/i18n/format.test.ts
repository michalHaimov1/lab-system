import { describe, expect, it } from "vitest";

import { formatLongDate, greetingFor, greetingPeriod, hourInIsrael } from "./format";

describe("greetingPeriod", () => {
  it.each([
    [5, "morning"],
    [11, "morning"],
    [12, "afternoon"],
    [16, "afternoon"],
    [17, "evening"],
    [21, "evening"],
    [22, "night"],
    [0, "night"],
    [4, "night"],
  ] as const)("hour %i is %s", (hour, period) => {
    expect(greetingPeriod(hour)).toBe(period);
  });
});

describe("time in Israel", () => {
  it("uses Israel time, not the server's UTC (winter, UTC+2)", () => {
    // 04:30 UTC = 06:30 in Israel: morning there, still night in UTC.
    const date = new Date("2026-12-10T04:30:00Z");
    expect(hourInIsrael(date)).toBe(6);
    expect(greetingFor(date)).toBe("בוקר טוב");
  });

  it("handles daylight saving time (summer, UTC+3)", () => {
    expect(hourInIsrael(new Date("2026-07-01T09:00:00Z"))).toBe(12);
    expect(greetingFor(new Date("2026-07-01T09:00:00Z"))).toBe("צהריים טובים");
  });

  it("shows the Israeli date even when UTC is still on the previous day", () => {
    // 23:30 UTC on 9 Dec = 01:30 on Thursday 10 Dec in Israel.
    expect(formatLongDate(new Date("2026-12-09T23:30:00Z"))).toBe("יום חמישי, 10 בדצמבר 2026");
  });
});
