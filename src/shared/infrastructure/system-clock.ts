import type { Clock } from "@/shared/domain/clock";

export const systemClock: Clock = {
  now: () => new Date(),
};
