import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Editorial (public-site) code must not depend on brutalist UI/public
  // components (see docs/DESIGN-OVERHAUL-PLAN.md).
  {
    files: [
      "src/components/editorial/**/*.{ts,tsx}",
      "src/lib/editorial/**/*.{ts,tsx}",
      "src/app/(public)/**/*.{ts,tsx}",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/components/ui/*", "@/components/public/*"],
              message:
                "Editorial components must not import brutalist components (see docs/DESIGN-OVERHAUL-PLAN.md).",
            },
          ],
        },
      ],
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
