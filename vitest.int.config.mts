import { fileURLToPath } from "node:url";

import { defineConfig } from "vitest/config";

// Integration tests: real (test) database, run one file at a time. Use `npm run test:int`.
export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "node",
    include: ["src/**/*.int.test.ts"],
    fileParallelism: false,
    testTimeout: 20_000,
  },
});
