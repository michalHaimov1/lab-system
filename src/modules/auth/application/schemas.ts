import { z } from "zod";

// Error messages are i18n keys, resolved to Hebrew in the presentation layer (src/i18n/he.ts).

export const loginSchema = z.object({
  username: z.string().trim().min(1, "validation.usernameRequired").max(50, "validation.tooLong"),
  password: z.string().min(1, "validation.passwordRequired").max(200, "validation.tooLong"),
});

export type LoginInput = z.infer<typeof loginSchema>;

/** Input for creating/updating an account from the seed script. */
export const userAccountSchema = z.object({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9._-]{3,30}$/, "validation.usernameFormat"),
  displayName: z.string().trim().min(1, "validation.required").max(50, "validation.tooLong"),
  password: z.string().min(10, "validation.passwordTooShort").max(200, "validation.tooLong"),
});

export type UserAccountInput = z.infer<typeof userAccountSchema>;
