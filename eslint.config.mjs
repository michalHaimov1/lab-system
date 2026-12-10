import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import boundaries from "eslint-plugin-boundaries";

// Layer classification. See CLAUDE.md -> "Architecture".
const elements = [
  { type: "domain", pattern: ["src/modules/*/domain", "src/shared/domain"] },
  { type: "application", pattern: ["src/modules/*/application", "src/shared/application"] },
  { type: "infrastructure", pattern: ["src/modules/*/infrastructure", "src/shared/infrastructure"] },
  { type: "composition-root", pattern: "src/server" },
  { type: "presentation", pattern: ["src/app", "src/components", "src/i18n"] },
];

const frameworkPackages = ["next", "next/*", "react", "react-dom", "react/*", "next-auth", "next-auth/*"];
const prismaPackages = ["@prisma/*", "prisma", "**/generated/prisma", "**/generated/prisma/*"];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/**/*.{ts,tsx}"],
    plugins: { boundaries },
    settings: {
      "boundaries/elements": elements,
      "import/resolver": { typescript: { alwaysTryTypes: true } },
    },
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
      "boundaries/dependencies": [
        "error",
        {
          default: "disallow",
          policies: [
            {
              from: { element: { type: "domain" } },
              allow: { to: { element: { types: ["domain"] } } },
            },
            {
              from: { element: { type: "application" } },
              allow: { to: { element: { types: ["application", "domain"] } } },
            },
            {
              from: { element: { type: "infrastructure" } },
              allow: { to: { element: { types: ["infrastructure", "application", "domain"] } } },
            },
            {
              from: { element: { type: "composition-root" } },
              allow: {
                to: { element: { types: ["composition-root", "infrastructure", "application", "domain"] } },
              },
            },
            {
              from: { element: { type: "presentation" } },
              allow: { to: { element: { types: ["presentation", "application", "composition-root"] } } },
            },
          ],
        },
      ],
    },
  },
  // Domain: plain TypeScript only – no frameworks, no validation libs, no I/O.
  {
    files: ["src/modules/*/domain/**", "src/shared/domain/**"],
    ignores: ["**/*.test.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [...frameworkPackages, ...prismaPackages, "zod", "zod/*", "node:*", "fs", "path"],
              message: "Domain must stay pure TypeScript (see CLAUDE.md -> Architecture).",
            },
          ],
        },
      ],
    },
  },
  // Application: no Prisma, no Next.js / React.
  {
    files: ["src/modules/*/application/**", "src/shared/application/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [...frameworkPackages, ...prismaPackages],
              message: "Application must not depend on Prisma or Next.js/React (see CLAUDE.md -> Architecture).",
            },
          ],
        },
      ],
    },
  },
  // Presentation: Prisma is used only inside infrastructure.
  {
    files: ["src/app/**", "src/components/**", "src/i18n/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: prismaPackages,
              message: "Prisma is used only inside infrastructure/ (see CLAUDE.md -> Architecture).",
            },
          ],
        },
      ],
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "coverage/**", "next-env.d.ts", "src/shared/infrastructure/generated/**"]),
]);

export default eslintConfig;
