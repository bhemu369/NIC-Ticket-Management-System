import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/components/ui/**/*.{js,jsx,ts,tsx}"],
    rules: {
      "no-restricted-imports": ["error", {
        patterns: [{
          group: [
            "@/features/**",
            "@/server/**",
            "@/store/**",
            "@/lib/db",
            "@/lib/db/**",
            "@/lib/storage",
            "@/lib/storage/**",
            "@/lib/api/**",
          ],
          message: "Shared UI primitives may depend on presentation utilities and shared types only.",
        }],
      }],
    },
  },
  {
    files: ["src/features/**/*.{js,jsx,ts,tsx}"],
    rules: {
      "no-restricted-imports": ["error", {
        paths: [
          { name: "@/server", message: "Feature UI must call server behavior through an HTTP boundary." },
          { name: "drizzle-orm", message: "Drizzle is server infrastructure and cannot enter feature UI." },
        ],
        patterns: [{
          group: [
            "@/server/**",
            "@/app/**",
            "@/lib/db",
            "@/lib/db/**",
            "@/lib/storage",
            "@/lib/storage/**",
            "drizzle-orm/**",
            "@/features/*/*",
            "@/features/*/*/**",
          ],
          message: "Use the feature barrel across features; keep feature UI independent of server and database modules.",
        }],
      }],
    },
  },
  {
    files: ["src/server/**/*.{js,jsx,ts,tsx}"],
    rules: {
      "no-restricted-imports": ["error", {
        paths: [
          { name: "@/lib/db", message: "Inject a database handle from the runtime entry point." },
          { name: "@/lib/db/index", message: "Inject a database handle from the runtime entry point." },
          { name: "@/lib/db/client", message: "Only runtime entry points may create database clients." },
          { name: "@/lib/db/runtime", message: "Runtime configuration belongs in an entry point." },
          { name: "@/lib/storage", message: "Inject a storage adapter from the runtime entry point." },
          { name: "@/lib/storage/index", message: "Inject a storage adapter from the runtime entry point." },
          { name: "@/lib/storage/client", message: "Only runtime entry points may create storage clients." },
        ],
        patterns: [{
          group: [
            "@/app/**",
            "@/features/**",
            "@/components/**",
            "@/store/**",
            "@/lib/api/**",
            "@/server/*/*",
            "@/server/*/*/**",
            "@/server/workflows",
            "@/server/workflows/**",
          ],
          message: "Server domains use injected infrastructure, same-domain relative imports and other domain barrels only.",
        }],
      }],
    },
  },
  {
    files: ["src/types/**/*.{js,jsx,ts,tsx}", "src/features/**/types.ts"],
    rules: {
      "no-restricted-imports": ["error", {
        patterns: [{
          group: ["drizzle-orm", "drizzle-orm/**", "@/lib/db/schema", "@/lib/db/types"],
          message: "DTO and shared type files cannot depend on Drizzle or database schema types.",
        }],
      }],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
