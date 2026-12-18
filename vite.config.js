import { defineConfig } from "vite";

export default defineConfig({
  // relative paths, so the built site works from any folder or host
  base: "./",
  server: { port: 5173 },
});
