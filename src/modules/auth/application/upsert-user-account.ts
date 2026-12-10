import { err, ok, type Result } from "@/shared/domain/result";

import type { AuthenticatedUserDto } from "./dto";
import type { PasswordHasher, UserRepository } from "./ports";
import { userAccountSchema } from "./schemas";

export interface UpsertUserAccountDeps {
  users: UserRepository;
  hasher: PasswordHasher;
}

export type UpsertUserAccount = (
  input: unknown,
) => Promise<Result<AuthenticatedUserDto, { code: "INVALID_INPUT"; issues: string[] }>>;

/**
 * Creates an account, or updates its display name and password if the username already exists.
 * Used by the seed script – there is no public sign-up.
 */
export function createUpsertUserAccount(deps: UpsertUserAccountDeps): UpsertUserAccount {
  return async (input) => {
    const parsed = userAccountSchema.safeParse(input);
    if (!parsed.success) {
      return err({
        code: "INVALID_INPUT",
        issues: parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`),
      });
    }

    const { username, displayName, password } = parsed.data;
    const user = await deps.users.upsert({
      username,
      displayName,
      passwordHash: await deps.hasher.hash(password),
    });

    return ok({ id: user.id, username: user.username, displayName: user.displayName });
  };
}
