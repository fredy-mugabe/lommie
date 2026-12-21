import { defineConfig, loadEnv } from "vite";
import { join } from "node:path";

export default defineConfig(({ mode }) => {
  // settings from .env (never uploaded to GitHub) — see .env.example
  const env = { ...loadEnv(mode, process.cwd(), ""), ...process.env };
  return {
    // relative paths, so the built site works from any folder or host
    base: "./",
    // host: true lets phones on the same Wi-Fi open the site (see the "Network" address in the terminal)
    server: { port: 5173, host: true, watch: { ignored: ["**/.data/**", "**/.netlify/**"] } },
    build: { rollupOptions: { input: { main: "index.html", admin: "admin.html" } } },
    plugins: [devApi(env)],
  };
});

// runs the same backend as Netlify inside `npm run dev`; orders are saved in the .data folder
function devApi(env) {
  return {
    name: "lommie-dev-api",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url.startsWith("/api/")) return next();
        try {
          const { createApp } = await server.ssrLoadModule("/server/app.js");
          const { fileStore, outboxMailer } = await server.ssrLoadModule("/server/stores.js");
          const { createMailer } = await server.ssrLoadModule("/server/mailer.js");
          const app = createApp({
            store: fileStore(join(server.config.root, ".data")),
            mailer: createMailer(env) || outboxMailer(join(server.config.root, ".data", "outbox")),
            env,
          });
          const chunks = [];
          let size = 0;
          for await (const c of req) { size += c.length; if (size <= 100_000) chunks.push(c); }
          if (size > 100_000) { res.statusCode = 413; res.setHeader("Content-Type", "application/json"); return res.end('{"error":"Request too large."}'); }
          const headers = new Headers();
          for (const h of ["content-type", "authorization"]) if (req.headers[h]) headers.set(h, String(req.headers[h]));
          const request = new Request(new URL(req.url, `http://${req.headers.host || "localhost"}`), {
            method: req.method, headers,
            body: ["GET", "HEAD"].includes(req.method) ? undefined : Buffer.concat(chunks),
          });
          const response = await app(request);
          res.statusCode = response.status;
          response.headers.forEach((v, k) => res.setHeader(k, v));
          res.end(Buffer.from(await response.arrayBuffer()));
        } catch (e) {
          server.config.logger.error("[lommie] dev API error: " + (e && e.stack || e));
          res.statusCode = 500;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: "Dev server error, see the terminal." }));
        }
      });
    },
  };
}
