// run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createApp } from "./app.js";
import { memoryStore, fileStore } from "./stores.js";
import { createMailer } from "./mailer.js";
import { redisStore } from "./redis-store.js";
import { PRODUCTS } from "../src/catalog.js";

const ADMIN = "test-admin-password-123";
function setup({ failMail = false } = {}) {
  const store = memoryStore(), sent = [];
  const mailer = { async send(m) { if (failMail) throw new Error("smtp down"); sent.push(m); } };
  const app = createApp({ store, mailer, env: { ADMIN_PASSWORD: ADMIN, OWNER_EMAIL: "owner@example.com" } });
  const call = async (method, path, body, headers = {}) => {
    const res = await app(new Request("http://shop.test" + path, {
      method, body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
      headers: { ...(body !== undefined ? { "Content-Type": "application/json" } : {}), ...headers },
    }));
    return { status: res.status, data: await res.json() };
  };
  const admin = (method, path, body) => call(method, path, body, { Authorization: "Bearer " + ADMIN });
  return { store, sent, app, call, admin };
}
const form = (over = {}) => ({
  items: [{ id: "tee-cross-black", size: "M", qty: 2 }, { id: "hoodie-zip-blue", size: "L", qty: 1 }],
  contact: { email: "buyer@example.com", phone: "+1 602 555 0100" },
  ship: { name: "Test Buyer", address: "1 Test St", city: "Phoenix", state: "AZ", zip: "85001", country: "United States" },
  ...over,
});

test("an order is priced from the catalog, not from the browser", async () => {
  const { call, store } = setup();
  const r = await call("POST", "/api/orders", form({ items: [{ id: "tee-cross-black", size: "M", qty: 2, price: 0.01 }, { id: "hoodie-zip-blue", size: "L", qty: 1, price: 1 }] }));
  assert.equal(r.status, 201);
  assert.match(r.data.no, /^LOM-[2-9A-HJ-NP-Z]{6}$/);
  assert.equal(r.data.total, 184);
  assert.equal(r.data.payLink, "https://cash.app/$ChanceByiringiro1/184.00");
  assert.ok(r.data.token.length >= 30);
  const saved = await store.get("orders/" + r.data.no);
  assert.equal(saved.status, "awaiting_payment");
  assert.equal(saved.total, 18400);
  assert.ok(!JSON.stringify(saved).includes(r.data.token), "the token itself is never stored");
  assert.ok(!("tokenHash" in r.data));
});

test("the same product and size are merged into one line", async () => {
  const { call } = setup();
  const r = await call("POST", "/api/orders", form({ items: [{ id: "tee-walk-white", size: "S", qty: 1 }, { id: "tee-walk-white", size: "S", qty: 2 }] }));
  assert.equal(r.data.items.length, 1);
  assert.equal(r.data.items[0].qty, 3);
  assert.equal(r.data.total, 120);
});

test("bad orders are refused with a clear message", async () => {
  const { call, store } = setup();
  const cases = [
    [form({ items: [] }), /cart is empty/],
    [form({ items: [{ id: "nope", size: "M", qty: 1 }] }), /no longer available/],
    [form({ items: [{ id: "tee-walk-white", size: "XXL", qty: 1 }] }), /choose a size/],
    [form({ items: [{ id: "tee-walk-white", size: "M", qty: 0 }] }), /quantity/],
    [form({ items: [{ id: "tee-walk-white", size: "M", qty: 1.5 }] }), /quantity/],
    [form({ items: [{ id: "tee-walk-white", size: "M", qty: 11 }] }), /up to 10/],
    [form({ items: Array.from({ length: 21 }, () => ({ id: "tee-walk-white", size: "M", qty: 1 })) }), /Too many/],
    [form({ contact: { email: "not-an-email" } }), /valid email/],
    [form({ contact: { email: "a@b.com", phone: "call me" } }), /phone/],
    [form({ ship: { ...form().ship, city: "" } }), /fill in city/i],
    [form({ ship: { ...form().ship, name: "x".repeat(81) } }), /too long/],
    [form({ ship: { ...form().ship, zip: 85001 } }), /not valid/],
    [form({ website: "http://spam" }), /couldn't place/],
  ];
  for (const [body, msg] of cases) {
    const r = await call("POST", "/api/orders", body);
    assert.equal(r.status, 400, JSON.stringify(body).slice(0, 80));
    assert.match(r.data.error, msg);
  }
  assert.equal((await store.list("orders/")).length, 0);
});

test("requests that are not JSON, too large or unknown are refused", async () => {
  const { call } = setup();
  assert.equal((await call("POST", "/api/orders", "{oops")).status, 400);
  assert.equal((await call("POST", "/api/orders", "[]")).status, 400);
  assert.equal((await call("POST", "/api/orders", JSON.stringify(form()), { "Content-Type": "text/plain" })).status, 415);
  assert.equal((await call("POST", "/api/orders", JSON.stringify({ ...form(), pad: "x".repeat(25000) }))).status, 413);
  assert.equal((await call("GET", "/api/orders")).status, 404);
  assert.equal((await call("GET", "/api/nothing")).status, 404);
  assert.equal((await call("GET", "/api/health")).data.ok, true);
});

test("control characters and line breaks are flattened", async () => {
  const { call, store } = setup();
  const r = await call("POST", "/api/orders", form({ ship: { ...form().ship, name: "Test\r\nBcc: evil@example.com\u0000 Buyer" } }));
  const saved = await store.get("orders/" + r.data.no);
  assert.equal(saved.ship.name, "Test Bcc: evil@example.com Buyer");
});

test("editing details updates the same order while it waits for payment", async () => {
  const { call, store } = setup();
  const a = await call("POST", "/api/orders", form());
  const b = await call("POST", "/api/orders", form({ no: a.data.no, token: a.data.token, ship: { ...form().ship, city: "Tempe" } }));
  assert.equal(b.status, 200);
  assert.equal(b.data.no, a.data.no);
  assert.equal(b.data.token, a.data.token);
  assert.equal((await store.get("orders/" + a.data.no)).ship.city, "Tempe");
  // the wrong token makes a new order and leaves the first one alone
  const c = await call("POST", "/api/orders", form({ no: a.data.no, token: "wrong", ship: { ...form().ship, city: "Mesa" } }));
  assert.equal(c.status, 201);
  assert.notEqual(c.data.no, a.data.no);
  assert.equal((await store.get("orders/" + a.data.no)).ship.city, "Tempe");
});

test("'I've sent the payment' emails the owner and the customer once", async () => {
  const { call, sent, store } = setup();
  const a = await call("POST", "/api/orders", form({ ship: { ...form().ship, name: "<b>Eve</b> Buyer" } }));
  const p = await call("POST", `/api/orders/${a.data.no}/paid`, { token: a.data.token });
  assert.equal(p.status, 200);
  assert.equal(p.data.status, "payment_claimed");
  assert.deepEqual(p.data.emailed, { owner: true, customer: true });
  assert.equal(sent.length, 2);
  const owner = sent.find(m => m.to === "owner@example.com"), customer = sent.find(m => m.to === "buyer@example.com");
  assert.match(owner.subject, new RegExp(`New order ${a.data.no} · \\$184\\.00`));
  assert.deepEqual(owner.replyTo, { name: "<b>Eve</b> Buyer", address: "buyer@example.com" });
  assert.ok(owner.html.includes("&lt;b&gt;Eve&lt;/b&gt;") && !owner.html.includes("<b>Eve"), "customer text is escaped");
  assert.ok(owner.html.includes("http://shop.test/admin.html"));
  assert.ok(owner.text.includes("Cross Chain Tee - Black, size M"));
  assert.equal(customer.replyTo, "owner@example.com");
  assert.match(customer.subject, /We got your LOMMIE order/);
  // clicking again does not send more emails
  const again = await call("POST", `/api/orders/${a.data.no}/paid`, { token: a.data.token });
  assert.equal(again.status, 200);
  assert.equal(sent.length, 2);
  assert.equal((await store.get("orders/" + a.data.no)).history.length, 2);
  // details can no longer be changed: a new order is made instead
  const edit = await call("POST", "/api/orders", form({ no: a.data.no, token: a.data.token }));
  assert.notEqual(edit.data.no, a.data.no);
});

test("the emails name the way the customer paid", async () => {
  for (const [method, app, to, saved] of [["zelle", "Zelle", "CHANCE (602-818-8302)", "zelle"], ["cash", "Cash App", "$ChanceByiringiro1", "cash"], [undefined, "Cash App", "$ChanceByiringiro1", "cash"], ["constructor", "Cash App", "$ChanceByiringiro1", "cash"]]) {
    const { call, sent, store } = setup();
    const a = await call("POST", "/api/orders", form());
    assert.equal((await call("POST", `/api/orders/${a.data.no}/paid`, { token: a.data.token, method })).status, 200);
    assert.equal((await store.get("orders/" + a.data.no)).method, saved);
    assert.equal(sent.length, 2);
    assert.ok(sent.find(m => m.to === "owner@example.com").subject.endsWith("check " + app));
    for (const m of sent) for (const body of [m.html, m.text]) {
      assert.ok(body.includes(app) && body.includes(to));
      assert.ok(!body.includes(app === "Zelle" ? "Cash App" : "Zelle"));
    }
  }
});

test("a wrong token or order number cannot mark an order paid", async () => {
  const { call, sent } = setup();
  const a = await call("POST", "/api/orders", form());
  assert.equal((await call("POST", `/api/orders/${a.data.no}/paid`, { token: "nope" })).status, 404);
  assert.equal((await call("POST", `/api/orders/${a.data.no}/paid`, {})).status, 404);
  assert.equal((await call("POST", `/api/orders/LOM-AAAAAA/paid`, { token: a.data.token })).status, 404);
  assert.equal((await call("POST", `/api/orders/..%2F..%2Fx/paid`, { token: a.data.token })).status, 404);
  assert.equal(sent.length, 0);
});

test("if email fails the order is still saved, and a retry sends it", async () => {
  const t = setup({ failMail: true });
  const a = await t.call("POST", "/api/orders", form());
  const p = await t.call("POST", `/api/orders/${a.data.no}/paid`, { token: a.data.token });
  assert.equal(p.status, 200);
  assert.deepEqual(p.data.emailed, { owner: false, customer: false });
  assert.equal((await t.store.get("orders/" + a.data.no)).status, "payment_claimed");
  // same store, working email
  const sent = [];
  const app2 = createApp({ store: t.store, mailer: { async send(m) { sent.push(m); } }, env: {} });
  const res = await app2(new Request(`http://shop.test/api/orders/${a.data.no}/paid`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: a.data.token }) }));
  assert.deepEqual((await res.json()).emailed, { owner: true, customer: true });
  assert.equal(sent.length, 2);
  assert.equal(sent.find(m => m.subject.startsWith("New order")).to, "Lommie80@gmail.com", "default owner address");
});

test("with no email set up, orders still work", async () => {
  const store = memoryStore();
  const app = createApp({ store, mailer: null, env: {} });
  const post = (path, body) => app(new Request("http://x" + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })).then(r => r.json());
  const a = await post("/api/orders", form());
  const p = await post(`/api/orders/${a.no}/paid`, { token: a.token });
  assert.equal(p.status, "payment_claimed");
  assert.deepEqual(p.emailed, { owner: false, customer: false });
});

test("the admin API needs the right password", async () => {
  const { call, admin } = setup();
  assert.equal((await call("GET", "/api/admin/orders")).status, 401);
  assert.equal((await call("GET", "/api/admin/orders", undefined, { Authorization: "Bearer wrong" })).status, 401);
  assert.equal((await admin("GET", "/api/admin/orders")).status, 200);
  const noPass = createApp({ store: memoryStore(), env: { ADMIN_PASSWORD: "short" } });
  const r = await noPass(new Request("http://x/api/admin/orders", { headers: { Authorization: "Bearer short" } }));
  assert.equal(r.status, 503, "a short or missing password turns the admin API off");
});

test("the owner lists orders, marks them paid and shipped, and the customer is emailed", async () => {
  const { call, admin, sent } = setup();
  const a = await call("POST", "/api/orders", form());
  await call("POST", `/api/orders/${a.data.no}/paid`, { token: a.data.token });
  const list = await admin("GET", "/api/admin/orders");
  assert.equal(list.data.orders.length, 1);
  assert.ok(!("tokenHash" in list.data.orders[0]));
  assert.equal(list.data.orders[0].contact.email, "buyer@example.com");

  const paid = await admin("PATCH", `/api/admin/orders/${a.data.no}`, { status: "paid" });
  assert.equal(paid.data.order.status, "paid");
  assert.equal(paid.data.emailed, true);
  assert.match(sent.at(-1).subject, /Payment received/);
  assert.equal(sent.at(-1).to, "buyer@example.com");

  const same = await admin("PATCH", `/api/admin/orders/${a.data.no}`, { status: "paid" });
  assert.equal(same.data.emailed, null, "no email when nothing changed");

  const shipped = await admin("PATCH", `/api/admin/orders/${a.data.no}`, { status: "shipped", tracking: "1Z<script>" });
  assert.equal(shipped.data.emailed, true);
  assert.match(sent.at(-1).subject, /on its way/);
  assert.ok(sent.at(-1).html.includes("1Z&lt;script&gt;"));

  const cancel = await admin("PATCH", `/api/admin/orders/${a.data.no}`, { status: "cancelled" });
  assert.equal(cancel.data.emailed, null, "cancelling sends nothing");
  assert.equal(sent.length, 4);
  assert.equal((await call("POST", `/api/orders/${a.data.no}/paid`, { token: a.data.token })).status, 409);

  assert.equal((await admin("PATCH", `/api/admin/orders/${a.data.no}`, { status: "lost" })).status, 400);
  assert.equal((await admin("PATCH", `/api/admin/orders/LOM-ZZZZZZ`, { status: "paid" })).status, 404);
  assert.equal((await admin("PATCH", `/api/admin/orders/bad`, { status: "paid" })).status, 404);
});

test("the email list keeps each address once", async () => {
  const { call, admin } = setup();
  assert.equal((await call("POST", "/api/subscribe", { email: "Fan@Example.com" })).status, 200);
  assert.equal((await call("POST", "/api/subscribe", { email: "fan@example.com" })).status, 200);
  assert.equal((await call("POST", "/api/subscribe", { email: "nope" })).status, 400);
  const r = await admin("GET", "/api/admin/subscribers");
  assert.equal(r.data.subscribers.length, 1);
  assert.equal(r.data.subscribers[0].email, "Fan@Example.com");
});

test("order numbers are unique across many orders", async () => {
  const { call } = setup();
  const nos = new Set();
  for (let i = 0; i < 60; i++) nos.add((await call("POST", "/api/orders", form())).data.no);
  assert.equal(nos.size, 60);
});

test("every catalog product can be ordered", async () => {
  const { call } = setup();
  for (const p of PRODUCTS) {
    const r = await call("POST", "/api/orders", form({ items: [{ id: p.id, size: "M", qty: 1 }] }));
    assert.equal(r.status, 201, p.id);
    assert.equal(r.data.total, p.price);
  }
});

test("the file store used by npm run dev saves, lists and refuses unsafe keys", async () => {
  const dir = await mkdtemp(join(tmpdir(), "lommie-"));
  try {
    const s = fileStore(dir);
    assert.equal(await s.get("orders/LOM-AAAAAA"), null);
    assert.deepEqual(await s.list("orders/"), []);
    await s.set("orders/LOM-AAAAAA", { a: 1 });
    assert.deepEqual(await s.get("orders/LOM-AAAAAA"), { a: 1 });
    assert.deepEqual(await s.list("orders/"), ["orders/LOM-AAAAAA"]);
    assert.ok((await readFile(join(dir, "orders", "LOM-AAAAAA.json"), "utf8")).includes('"a": 1'));
    await assert.rejects(s.set("orders/../../evil", {}));
    await assert.rejects(s.get("../x"));
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test("the Gmail mailer builds a real message (sent to a test transport, not the internet)", async () => {
  assert.equal(createMailer({}), null, "no Gmail settings means no mailer");
  const mailer = createMailer({ GMAIL_USER: "shop@example.com" }, { streamTransport: true, buffer: true, newline: "unix" });
  const info = await mailer.send({ to: "buyer@example.com", replyTo: { name: 'Eve "Q" Buyer', address: "eve@example.com" }, subject: "Hi · test", html: "<p>Hi</p>", text: "Hi" });
  const raw = info.message.toString();
  assert.match(raw, /^From: LOMMIE <shop@example\.com>$/m);
  assert.match(raw, /^To: buyer@example\.com$/m);
  assert.match(raw, /^Reply-To: "Eve \\"Q\\" Buyer" <eve@example\.com>$/m);
});

// a small stand-in for Upstash Redis, so the Vercel function can be tested without the internet
async function fakeUpstash() {
  const data = new Map();
  const server = createServer(async (req, res) => {
    let raw = ""; for await (const c of req) raw += c;
    const send = (code, body) => { res.statusCode = code; res.end(JSON.stringify(body)); };
    if (req.headers.authorization !== "Bearer t0k") return send(401, { error: "Unauthorized" });
    const [cmd, ...a] = JSON.parse(raw);
    if (cmd === "GET") return send(200, { result: data.get(a[0]) ?? null });
    if (cmd === "SET") { data.set(a[0], a[1]); return send(200, { result: "OK" }); }
    if (cmd === "MGET") return send(200, { result: a.map(k => data.get(k) ?? null) });
    if (cmd === "SCAN") {   // two keys per page, to exercise the paging
      const all = [...data.keys()], from = Number(a[0]), next = from + 2;
      return send(200, { result: [String(next >= all.length ? 0 : next), all.slice(from, next).filter(k => k.startsWith(a[2].slice(0, -1)))] });
    }
    send(400, { error: "ERR unknown command" });
  });
  await new Promise(r => server.listen(0, "127.0.0.1", r));
  return { data, server, url: "http://127.0.0.1:" + server.address().port };
}

test("the Vercel function takes a whole order, with rewritten and plain paths", async () => {
  const redis = await fakeUpstash();
  Object.assign(process.env, { STORAGE_KV_REST_API_URL: redis.url, STORAGE_KV_REST_API_TOKEN: "t0k", ADMIN_PASSWORD: ADMIN, GMAIL_USER: "", GMAIL_APP_PASSWORD: "" });
  try {
    const fn = await import("../api/index.js?full");
    const call = async (method, path, body, auth) => {
      const res = await fn[method](new Request("https://shop.test" + path, { method, body: body && JSON.stringify(body), headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...(auth ? { Authorization: "Bearer " + ADMIN } : {}) } }));
      return { status: res.status, data: await res.json() };
    };
    assert.deepEqual((await call("GET", "/api/health")).data, { ok: true, storage: true, email: false, admin: true });
    assert.equal((await call("GET", "/api?path=health")).data.ok, true);
    const nos = [];
    for (let i = 0; i < 5; i++) {
      const a = await call("POST", i % 2 ? "/api/orders" : "/api?path=orders", form());
      assert.equal(a.status, 201);
      nos.push(a.data.no);
      const paid = i % 2 ? `/api/orders/${a.data.no}/paid` : `/api/index?path=orders/${a.data.no}/paid`;
      assert.equal((await call("POST", paid, { token: a.data.token })).data.status, "payment_claimed");
    }
    assert.equal((await call("POST", "/api/subscribe", { email: "fan@example.com" })).status, 200);
    assert.equal((await call("GET", "/api?path=admin/orders")).status, 401);
    const list = await call("GET", "/api?path=admin/orders", null, true);
    assert.deepEqual(list.data.orders.map(o => o.no).sort(), nos.sort());
    assert.equal((await call("GET", "/api/admin/subscribers", null, true)).data.subscribers.length, 1);
    assert.equal((await call("PATCH", "/api?path=admin/orders/" + nos[0], { status: "shipped" }, true)).data.order.status, "shipped");
  } finally { redis.server.close(); redis.server.closeAllConnections(); }
});

test("without storage, checkout says so clearly; a storage failure never looks like a saved order", async () => {
  const post = app => app(new Request("http://x/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form()) }));
  assert.equal(redisStore({}), null);
  const off = await post(createApp({ store: redisStore({}) }));
  assert.equal(off.status, 503);
  assert.match((await off.json()).error, /isn't open yet/);
  const redis = await fakeUpstash();
  try {
    const bad = await post(createApp({ store: redisStore({ UPSTASH_REDIS_REST_URL: redis.url, UPSTASH_REDIS_REST_TOKEN: "wrong" }) }));
    assert.equal(bad.status, 500);
    assert.equal(redis.data.size, 0);
  } finally { redis.server.close(); redis.server.closeAllConnections(); }
});

test("every product photo has its light copies", async () => {
  for (const src of PRODUCTS.flatMap(p => p.imgs)) for (const size of ["s", "m", "l"]) {
    const f = "public/" + src.replace(/images\/([^/]+)\.\w+$/, `images/opt/$1-${size}.webp`);
    assert.ok((await readFile(f)).length > 500, f + " is missing: run npm run images");
  }
});
