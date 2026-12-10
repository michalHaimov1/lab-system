import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  /** Pooled connection used by the running app (Supabase transaction pooler, port 6543). */
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  /** Secret used by Auth.js to sign session tokens. Generate: see .env.example. */
  AUTH_SECRET: z.string().min(32),
});

export type Env = z.infer<typeof envSchema>;

export class InvalidEnvironmentError extends Error {
  constructor(issues: string) {
    super(`Invalid environment variables:\n${issues}`);
    this.name = "InvalidEnvironmentError";
  }
}

export function parseEnv(source: Record<string, string | undefined>): Env {
  const parsed = envSchema.safeParse(source);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`)
      .join("\n");
    throw new InvalidEnvironmentError(issues);
  }
  return parsed.data;
}

let cached: Env | undefined;

/** Validated environment, parsed once on first use (never at import time, so builds work without secrets). */
export function getEnv(): Env {
  cached ??= parseEnv(process.env);
  return cached;
}
