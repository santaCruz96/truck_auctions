import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

const alias = (from: string) => path.resolve(rootDir, `src/${from}`);

export default defineConfig({
  resolve: {
    alias: {
      "@app": alias("app"),
      "@pages": alias("pages"),
      "@widgets": alias("widgets"),
      "@features": alias("features"),
      "@entities": alias("entities"),
      "@shared": alias("shared"),
      "@mocks": alias("mocks"),
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
