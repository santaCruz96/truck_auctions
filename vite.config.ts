import react from "@vitejs/plugin-react";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

const alias = (from: string) => path.resolve(rootDir, `src/${from}`);

export default defineConfig({
  plugins: [react()],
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
  server: {
    port: 3000,
  },
  preview: {
    port: 3000,
  },
  build: {
    target: "es2020",
  },
});
