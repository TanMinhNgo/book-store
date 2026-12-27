import { defineConfig } from "vitest/config";

// Kept separate from vite.config.ts so tests do not load the Tailwind plugin.
export default defineConfig({
  esbuild: { jsx: "automatic" },
  test: {
    environment: "jsdom",
    setupFiles: ["./test/setup.ts"],
    include: ["test/**/*.test.{ts,tsx}"],
  },
});
