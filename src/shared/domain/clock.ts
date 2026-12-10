/** Source of the current time. Injected so date-dependent logic stays testable. */
export interface Clock {
  now(): Date;
}
