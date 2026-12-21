import { defineConfig } from "vite";

export default defineConfig({
  // relative paths, so the built site works from any folder or host
  base: "./",
  // host: true lets phones on the same Wi-Fi open the site (see the "Network" address in the terminal)
  server: { port: 5173, host: true },
});
