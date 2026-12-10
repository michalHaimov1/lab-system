// Runs integration tests against the separate TEST database configured in .env.test.
// Refuses to run if .env.test points at the same Supabase project as .env (production).
import { execSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

import { parse } from "dotenv";

if (!existsSync(".env.test")) {
  console.error("Missing .env.test – copy .env.test.example and fill in the TEST project's URLs.");
  process.exit(1);
}

const testEnv = parse(readFileSync(".env.test"));
const mainEnv = existsSync(".env") ? parse(readFileSync(".env")) : {};

function projectRefs(env: Record<string, string>): Set<string> {
  const refs = new Set<string>();
  for (const url of [env.DATABASE_URL, env.DIRECT_URL]) {
    const match = url?.match(/postgres\.([a-z0-9]+)@|db\.([a-z0-9]+)\.supabase\.co/);
    const ref = match?.[1] ?? match?.[2];
    if (ref) refs.add(ref);
  }
  return refs;
}

if (!testEnv.DATABASE_URL || !testEnv.DIRECT_URL) {
  console.error(".env.test must define DATABASE_URL and DIRECT_URL.");
  process.exit(1);
}

const mainRefs = projectRefs(mainEnv);
const shared = [...projectRefs(testEnv)].filter((ref) => mainRefs.has(ref));
const sameUrl = [testEnv.DATABASE_URL, testEnv.DIRECT_URL].some(
  (url) => url === mainEnv.DATABASE_URL || url === mainEnv.DIRECT_URL,
);
if (shared.length > 0 || sameUrl) {
  console.error("Refusing to run: .env.test points at the same database as .env. Use the separate test project.");
  process.exit(1);
}

const env: NodeJS.ProcessEnv = { ...process.env, ...testEnv, NODE_ENV: "test" };
const run = (command: string) => execSync(command, { stdio: "inherit", env });

try {
  run("npx prisma migrate deploy");
  run("npx vitest run --config vitest.int.config.mts");
} catch {
  process.exit(1);
}
