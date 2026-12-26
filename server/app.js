/* ============================================================
   LOMMIE backend: orders, order emails and the admin API.
   The same code runs on Vercel (api/index.js)
   and inside `npm run dev` (see vite.config.js).

   createApp({ store, mailer, env }) returns a function that takes
   a web Request and returns a web Response.
     store  – { get(key), set(key, value), list(prefix) } saving JSON, or null when not set up
     mailer – { send({ to, subject, html, text, replyTo }) } or null
     env    – ADMIN_PASSWORD, OWNER_EMAIL
   ============================================================ */
import { createHash, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { CASHTAG, PAY, PRODUCTS, SHIPPING_USD, SIZES } from "../src/catalog.js";
import { orderEmails, statusEmail } from "./emails.js";

const byId = new Map(PRODUCTS.map(p => [p.id, p]));
export const STATUSES = ["awaiting_payment", "payment_claimed", "paid", "shipped", "cancelled"];
const DEFAULT_OWNER = "Lommie80@gmail.com";
const MAX_BODY = 20_000;          // characters in one request
const MAX_LINES = 20, MAX_QTY = 10;
const ORDER_NO = /^LOM-[2-9A-HJ-NP-Z]{6}$/;
const NO_CHARS = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const EMAIL = /^[^\s@<>()",;:\\[\]]+@[^\s@<>()",;:\\[\]]+\.[A-Za-z]{2,}$/;

// the delivery form; [name, longest allowed, required]
const SHIP_FIELDS = [["name", 80, true], ["address", 160, true], ["city", 60, true], ["state", 40, true], ["zip", 12, true], ["country", 60, true]];

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

const json = (status, data) => new Response(JSON.stringify(data), {
  status,
  headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
});
const sha256 = s => createHash("sha256").update(String(s)).digest();
const sameSecret = (a, b) => timingSafeEqual(sha256(a), sha256(b));
const cents = dollars => Math.round(dollars * 100);
export const money = c => "$" + (c / 100).toFixed(2);
export const payLink = c => `https://cash.app/${CASHTAG}/${(c / 100).toFixed(2)}`;

// text from the customer: one line, no control characters, within a length limit
function text(value, label, max, required) {
  if (value == null) value = "";
  if (typeof value !== "string") throw new HttpError(400, `${label} is not valid.`);
  const v = value.replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, " ").replace(/\s+/g, " ").trim();
  if (required && !v) throw new HttpError(400, `Please fill in ${label.toLowerCase()}.`);
  if (v.length > max) throw new HttpError(400, `${label} is too long (${max} characters at most).`);
  return v;
}
const label = k => ({ zip: "ZIP code", name: "Full name" })[k] || k[0].toUpperCase() + k.slice(1);

function checkEmail(value) {
  const v = text(value, "Email", 120, true);
  if (!EMAIL.test(v)) throw new HttpError(400, "Please enter a valid email address.");
  return v;
}

// turn the cart into order lines, always using the prices from the catalog
function readItems(items) {
  if (!Array.isArray(items) || !items.length) throw new HttpError(400, "Your cart is empty.");
  if (items.length > MAX_LINES) throw new HttpError(400, "Too many items in one order.");
  const lines = new Map();
  for (const it of items) {
    const p = it && typeof it.id === "string" ? byId.get(it.id) : null;
    if (!p) throw new HttpError(400, "One of the products in your cart is no longer available. Please remove it and try again.");
    if (!SIZES.includes(it.size)) throw new HttpError(400, `Please choose a size for ${p.name}.`);
    if (!Number.isInteger(it.qty) || it.qty < 1) throw new HttpError(400, "A quantity in your cart is not valid.");
    const key = p.id + "|" + it.size;
    const line = lines.get(key) || { id: p.id, name: `${p.name} - ${p.colour}`, size: it.size, qty: 0, price: cents(p.price) };
    line.qty += it.qty;
    if (line.qty > MAX_QTY) throw new HttpError(400, `You can order up to ${MAX_QTY} of each item. For bigger orders, contact us.`);
    lines.set(key, line);
  }
  return [...lines.values()];
}

function readOrderForm(body) {
  if (body.website) throw new HttpError(400, "We couldn't place this order.");   // hidden field only bots fill in
  const c = body.contact || {}, s = body.ship || {};
  const contact = { email: checkEmail(c.email), phone: text(c.phone, "Phone", 30, false) };
  if (contact.phone && !/^[0-9+()\-. ]{5,30}$/.test(contact.phone)) throw new HttpError(400, "Please enter a valid phone number, or leave it empty.");
  const ship = Object.fromEntries(SHIP_FIELDS.map(([k, max, req]) => [k, text(s[k], label(k), max, req)]));
  const items = readItems(body.items);
  const subtotal = items.reduce((t, l) => t + l.price * l.qty, 0);
  const shipping = cents(SHIPPING_USD);
  return { contact, ship, items, subtotal, shipping, total: subtotal + shipping };
}

async function readBody(request) {
  if (!/^application\/json\b/i.test(request.headers.get("content-type") || "")) throw new HttpError(415, "Send JSON.");
  if (Number(request.headers.get("content-length") || 0) > MAX_BODY) throw new HttpError(413, "Request too large.");
  const raw = await request.text();
  if (raw.length > MAX_BODY) throw new HttpError(413, "Request too large.");
  try {
    const body = JSON.parse(raw);
    if (!body || typeof body !== "object" || Array.isArray(body)) throw 0;
    return body;
  } catch { throw new HttpError(400, "Request is not valid JSON."); }
}

// what the customer's browser gets back about its order (never the token hash)
const forCustomer = o => ({
  no: o.no, status: o.status, items: o.items, subtotal: o.subtotal / 100, shipping: o.shipping / 100,
  total: o.total / 100, payLink: payLink(o.total), cashtag: CASHTAG,
});
const forAdmin = ({ tokenHash, ...o }) => o;

export function createApp({ store, mailer = null, env = {}, now = () => new Date() }) {
  const ownerEmail = (env.OWNER_EMAIL || DEFAULT_OWNER).trim();
  const key = no => "orders/" + no;

  async function send(message) {
    if (!mailer) return false;
    try { await mailer.send(message); return true; }
    catch (e) { console.error("[lommie] email failed:", e && e.message); return false; }
  }

  async function newOrderNo() {
    for (let i = 0; i < 8; i++) {
      let no = "LOM-";
      for (let j = 0; j < 6; j++) no += NO_CHARS[randomInt(NO_CHARS.length)];
      if (!(await store.get(key(no)))) return no;
    }
    throw new Error("could not find a free order number");
  }

  async function findOwnOrder(no, token) {
    if (typeof no !== "string" || !ORDER_NO.test(no) || typeof token !== "string" || token.length > 100) return null;
    const o = await store.get(key(no));
    return o && sameSecret(sha256(token).toString("hex"), o.tokenHash) ? o : null;
  }

  // POST /api/orders — create the order, or update it while it still waits for payment
  async function placeOrder(body) {
    const form = readOrderForm(body);
    const at = now().toISOString();
    const existing = await findOwnOrder(body.no, body.token);
    if (existing && existing.status === "awaiting_payment") {
      const o = { ...existing, ...form, updatedAt: at };
      await store.set(key(o.no), o);
      return json(200, { ...forCustomer(o), token: body.token });
    }
    const token = randomBytes(24).toString("base64url");
    const o = {
      no: await newOrderNo(), tokenHash: sha256(token).toString("hex"), status: "awaiting_payment",
      createdAt: at, updatedAt: at, ...form, emails: {}, history: [{ at, status: "awaiting_payment", by: "customer" }],
    };
    await store.set(key(o.no), o);
    return json(201, { ...forCustomer(o), token });
  }

  // POST /api/orders/:no/paid — the customer says they sent the money; email the owner and the customer
  async function claimPaid(no, body, origin) {
    let o = await findOwnOrder(no, body.token);
    if (!o) throw new HttpError(404, "We couldn't find this order. Please check out again.");
    if (o.status === "cancelled") throw new HttpError(409, "This order was cancelled. Please contact us.");
    if (o.status === "awaiting_payment") {
      const at = now().toISOString();
      const method = typeof body.method === "string" && Object.hasOwn(PAY, body.method) ? body.method : "cash";
      o = { ...o, method, status: "payment_claimed", updatedAt: at, history: [...o.history, { at, status: "payment_claimed", by: "customer" }] };
      await store.set(key(no), o);
    }
    // send each email once; a retry only resends the ones that failed
    if (o.status === "payment_claimed" && !(o.emails.owner && o.emails.customer)) {
      const mail = orderEmails(o, { ownerEmail, adminUrl: origin + "/admin.html" });
      const [owner, customer] = await Promise.all([
        o.emails.owner || send(mail.owner),
        o.emails.customer || send(mail.customer),
      ]);
      o = { ...o, emails: { ...o.emails, owner, customer } };
      await store.set(key(no), o);
    }
    return json(200, { ...forCustomer(o), emailed: { owner: !!o.emails.owner, customer: !!o.emails.customer } });
  }

  // POST /api/subscribe — the footer email list
  async function subscribe(body) {
    const email = checkEmail(body.email);
    const k = "subscribers/" + sha256(email.toLowerCase()).toString("hex");
    if (!(await store.get(k))) await store.set(k, { email, at: now().toISOString() });
    return json(200, { ok: true });
  }

  async function checkAdmin(request) {
    const pass = env.ADMIN_PASSWORD || "";
    if (pass.length < 10) throw new HttpError(503, "The admin password is not set up yet (ADMIN_PASSWORD, at least 10 characters).");
    const given = (request.headers.get("authorization") || "").replace(/^Bearer /, "");
    if (!given || !sameSecret(given, pass)) {
      await new Promise(r => setTimeout(r, 400));   // slows down password guessing
      throw new HttpError(401, "Wrong password.");
    }
  }

  async function listAll(prefix) {
    const keys = await store.list(prefix);
    return (store.getMany ? await store.getMany(keys) : await Promise.all(keys.map(k => store.get(k)))).filter(Boolean);
  }

  // PATCH /api/admin/orders/:no — the owner changes the status; the customer hears about paid and shipped
  async function updateStatus(no, body) {
    if (!ORDER_NO.test(no)) throw new HttpError(404, "Order not found.");
    let o = await store.get(key(no));
    if (!o) throw new HttpError(404, "Order not found.");
    if (!STATUSES.includes(body.status)) throw new HttpError(400, "Unknown status.");
    const tracking = text(body.tracking, "Tracking", 200, false);
    const note = text(body.note, "Note", 1000, false);
    const changed = body.status !== o.status;
    const at = now().toISOString();
    o = {
      ...o, status: body.status, updatedAt: at,
      ...(tracking ? { tracking } : {}), ...(body.note != null ? { note } : {}),
      history: changed ? [...o.history, { at, status: body.status, by: "owner" }] : o.history,
    };
    await store.set(key(no), o);
    let emailed = null;
    const mail = changed && body.notify !== false ? statusEmail(o, { ownerEmail }) : null;
    if (mail) {
      emailed = await send(mail);
      o = { ...o, emails: { ...o.emails, [o.status]: emailed } };
      await store.set(key(no), o);
    }
    return json(200, { order: forAdmin(o), emailed });
  }

  async function route(request) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "");
    const m = request.method;
    const parts = path.split("/").slice(2);   // "/api/orders/X/paid" -> ["orders", "X", "paid"]
    if (path === "/api/health" && m === "GET") return json(200, { ok: true, storage: !!store, email: !!mailer, admin: (env.ADMIN_PASSWORD || "").length >= 10 });
    if (!store) throw new HttpError(503, "Online checkout isn't open yet. Please message us on Instagram to order.");
    if (path === "/api/orders" && m === "POST") return placeOrder(await readBody(request));
    if (parts[0] === "orders" && parts.length === 3 && parts[2] === "paid" && m === "POST") return claimPaid(parts[1], await readBody(request), url.origin);
    if (path === "/api/subscribe" && m === "POST") return subscribe(await readBody(request));
    if (parts[0] === "admin") {
      await checkAdmin(request);
      if (path === "/api/admin/orders" && m === "GET") {
        const orders = (await listAll("orders/")).map(forAdmin).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        return json(200, { orders });
      }
      if (path === "/api/admin/subscribers" && m === "GET") {
        const subscribers = (await listAll("subscribers/")).sort((a, b) => b.at.localeCompare(a.at));
        return json(200, { subscribers });
      }
      if (parts[1] === "orders" && parts.length === 3 && m === "PATCH") return updateStatus(parts[2], await readBody(request));
    }
    throw new HttpError(404, "Not found.");
  }

  return async function handle(request) {
    try { return await route(request); }
    catch (e) {
      if (e instanceof HttpError) return json(e.status, { error: e.message });
      console.error("[lommie] server error:", e);
      return json(500, { error: "Something went wrong on our side. Please try again in a minute." });
    }
  };
}
