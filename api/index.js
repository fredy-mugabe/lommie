/* The shop's API on Vercel: vercel.json sends every /api/... request here, and server/app.js answers it.
   Setup steps and the environment variables it needs are in docs/GO_LIVE.md. */
import { createApp } from "../server/app.js";
import { createMailer } from "../server/mailer.js";
import { redisStore } from "../server/redis-store.js";

const app = createApp({ store: redisStore(process.env), mailer: createMailer(process.env), env: process.env });

function handle(request) {
  const url = new URL(request.url);
  // after the rewrite the original path may only be left in ?path=
  if (/^\/api(\/index(\.js)?)?\/?$/.test(url.pathname) && url.searchParams.get("path")) {
    url.pathname = "/api/" + url.searchParams.get("path");
    url.search = "";
    return app(new Request(url, request));
  }
  return app(request);
}

export { handle as GET, handle as POST, handle as PATCH };
