import path from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const root = path.dirname(fileURLToPath(import.meta.url));
const project = path.resolve(root, "../..");

export default defineConfig({
  root,
  base: "./",
  cacheDir: path.join(root, "node_modules/.vite"),
  plugins: [react()],
  resolve: {
    dedupe: ["react", "react-dom"],
    alias: {
      "@brand": path.join(project, "packages/brand/index.js"),
      "@core": path.join(project, "packages/core/index.js"),
    },
  },
  server: { host: "127.0.0.1", port: 5174, strictPort: true },
  build: { outDir: "dist", emptyOutDir: true },
});
