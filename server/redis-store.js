/* Keeps orders in Upstash Redis (free, connected from the Vercel dashboard → Storage).
   Vercel adds the address and token as environment variables by itself, sometimes with a prefix. */
const PREFIX = "lommie:";

export function redisSettings(env) {
  for (const [urlName, tokenName] of [["KV_REST_API_URL", "KV_REST_API_TOKEN"], ["UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN"]]) {
    for (const name of Object.keys(env)) {
      if (!name.endsWith(urlName)) continue;
      const token = env[name.slice(0, -urlName.length) + tokenName];
      if (env[name] && token) return { url: env[name].trim(), token: token.trim() };
    }
  }
  return null;
}

export function redisStore(env) {
  const settings = redisSettings(env);
  if (!settings) return null;
  async function command(...args) {
    const res = await fetch(settings.url, {
      method: "POST",
      headers: { Authorization: "Bearer " + settings.token, "Content-Type": "application/json" },
      body: JSON.stringify(args),
      signal: AbortSignal.timeout(8000),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.error) throw new Error(`order storage failed (${res.status}): ${data.error || "no details"}`);
    return data.result;
  }
  return {
    async get(key) { const v = await command("GET", PREFIX + key); return v == null ? null : JSON.parse(v); },
    async set(key, value) { await command("SET", PREFIX + key, JSON.stringify(value)); },
    async list(prefix) {
      const keys = new Set();
      let cursor = "0";
      do {
        const [next, found] = await command("SCAN", cursor, "MATCH", PREFIX + prefix + "*", "COUNT", "500");
        found.forEach(k => keys.add(k.slice(PREFIX.length)));
        cursor = String(next);
      } while (cursor !== "0");
      return [...keys];
    },
    // many orders in one request, for the orders page
    async getMany(keys) {
      const out = [];
      for (let i = 0; i < keys.length; i += 100) out.push(...await command("MGET", ...keys.slice(i, i + 100).map(k => PREFIX + k)));
      return out.map(v => v == null ? null : JSON.parse(v));
    },
  };
}
