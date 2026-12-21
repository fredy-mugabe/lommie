/* Places to keep orders while developing. On Netlify, Netlify Blobs is used instead (netlify/functions/api.mjs). */
import { mkdir, readFile, readdir, writeFile, rename } from "node:fs/promises";
import { join, dirname } from "node:path";

const SAFE_KEY = /^[a-z]+\/[A-Za-z0-9-]+$/;
const check = key => { if (!SAFE_KEY.test(key)) throw new Error("bad store key: " + key); return key; };

export function memoryStore() {
  const data = new Map();
  return {
    data,
    async get(key) { const v = data.get(check(key)); return v ? structuredClone(v) : null; },
    async set(key, value) { data.set(check(key), structuredClone(value)); },
    async list(prefix) { return [...data.keys()].filter(k => k.startsWith(prefix)); },
  };
}

// one JSON file per order, in the .data folder (not uploaded to GitHub)
export function fileStore(dir) {
  const file = key => join(dir, check(key) + ".json");
  return {
    async get(key) {
      try { return JSON.parse(await readFile(file(key), "utf8")); }
      catch (e) { if (e.code === "ENOENT") return null; throw e; }
    },
    async set(key, value) {
      const f = file(key);
      await mkdir(dirname(f), { recursive: true });
      await writeFile(f + ".tmp", JSON.stringify(value, null, 2));
      await rename(f + ".tmp", f);
    },
    async list(prefix) {
      const folder = prefix.replace(/\/$/, "");
      try { return (await readdir(join(dir, folder))).filter(n => n.endsWith(".json")).map(n => folder + "/" + n.slice(0, -5)); }
      catch (e) { if (e.code === "ENOENT") return []; throw e; }
    },
  };
}

// while developing without Gmail set up, emails are saved as files you can open in a browser
export function outboxMailer(dir) {
  return {
    async send(m) {
      await mkdir(dir, { recursive: true });
      const name = `${new Date().toISOString().replace(/[:.]/g, "-")}-${String(m.subject).replace(/[^A-Za-z0-9]+/g, "-").slice(0, 60)}.html`;
      const head = `<!-- to: ${String(m.to).replace(/--/g, "")} | subject: ${String(m.subject).replace(/--/g, "")} -->\n`;
      await writeFile(join(dir, name), head + m.html);
      console.log(`[lommie] email to ${m.to} — "${m.subject}" saved in .data/outbox/${name}`);
    },
  };
}
