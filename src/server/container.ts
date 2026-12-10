import "server-only";

import { systemClock } from "@/shared/infrastructure/system-clock";

/**
 * Composition root: the only place that wires use cases to concrete infrastructure.
 * Presentation code gets its dependencies from here.
 */
export const container = {
  clock: systemClock,
};
