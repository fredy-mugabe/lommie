/* The owner's orders page (admin.html). Talks to /api/admin/... with the admin password. */
import { payBy } from "./catalog.js";
const root = document.getElementById("root");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const money = c => "$" + (c / 100).toFixed(2);
const when = iso => new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
const STATUS = {
  payment_claimed: "Check payment", awaiting_payment: "Not paid yet", paid: "Paid", shipped: "Shipped", cancelled: "Cancelled",
};
const TABS = [["todo", "To do"], ["payment_claimed", "Check payment"], ["paid", "Paid — to ship"], ["awaiting_payment", "Not paid yet"], ["shipped", "Shipped"], ["cancelled", "Cancelled"], ["all", "All"]];

let password = sessionStorage.getItem("lommie-admin") || "";
let orders = [], subscribers = [], tab = "todo";

let toastT;
function toast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg; t.classList.add("show");
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2600);
}

async function api(path, { method = "GET", body } = {}) {
  let res, data = {};
  try {
    res = await fetch("/api/admin/" + path, {
      method,
      headers: { Authorization: "Bearer " + password, ...(body ? { "Content-Type": "application/json" } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    data = await res.json().catch(() => ({}));
  } catch { throw new Error("Can't reach the server. Check your connection."); }
  if (!res.ok) throw Object.assign(new Error(res.status === 401 ? "Wrong password." : data.error || "Something went wrong."), { status: res.status });
  return data;
}

function logout(message = "") { password = ""; sessionStorage.removeItem("lommie-admin"); loginView(message); }
// a wrong or changed password sends you back to the login screen; other errors show as a message
const fail = (x, btn) => { if (x.status === 401) return logout("Your password changed. Please log in again."); toast(x.message); if (btn) btn.disabled = false; };

function loginView(error = "") {
  root.innerHTML = `
  <form class="login" id="login">
    <div class="logo">LOMMIE</div>
    <h1 style="font-size:22px">Orders</h1>
    <input type="password" id="pw" placeholder="Admin password" autocomplete="current-password" required>
    <p class="err" id="loginErr">${esc(error)}</p>
    <button class="btn">Log in</button>
  </form>`;
  const f = document.getElementById("login");
  f.pw.focus();
  f.onsubmit = async e => {
    e.preventDefault();
    password = f.pw.value;
    const btn = f.querySelector("button"); btn.disabled = true;
    try { await load(); sessionStorage.setItem("lommie-admin", password); }
    catch (x) { logout(x.message); }
  };
}

async function load() {
  const [o, s] = await Promise.all([api("orders"), api("subscribers")]);
  orders = o.orders; subscribers = s.subscribers;
  view();
}

const inTab = (o, t) => t === "all" ? true : t === "todo" ? ["payment_claimed", "paid"].includes(o.status) : o.status === t;

function orderCard(o) {
  const s = o.ship, c = o.contact;
  const open = ["awaiting_payment", "payment_claimed"].includes(o.status);   // still waiting for the money
  const btn = (status, label, cls = "") => o.status === status ? "" : `<button class="btn ${cls}" data-no="${esc(o.no)}" data-status="${status}">${label}</button>`;
  return `
  <article class="order">
    <div class="top">
      <span class="no">${esc(o.no)}</span>
      <span class="badge s-${esc(o.status)}">${esc(STATUS[o.status] || o.status)}</span>
      <span class="muted">${when(o.createdAt)}</span>
      <strong>${money(o.total)}</strong>
    </div>
    ${o.status === "payment_claimed" ? `<p class="hint">The customer says they sent ${money(o.total)}. Find it in ${payBy(o.method).app} (note: ${esc(o.no)}) before you mark it paid.</p>` : ""}
    <div class="cols">
      <div><h3>Items</h3>${o.items.map(l => `<div>${l.qty} × ${esc(l.name)} · ${esc(l.size)}</div>`).join("")}</div>
      <div><h3>Ship to</h3>${[s.name, s.address, `${s.city}, ${s.state} ${s.zip}`, s.country].map(esc).join("<br>")}</div>
      <div><h3>Customer</h3><a href="mailto:${esc(c.email)}?subject=${encodeURIComponent("Your LOMMIE order " + o.no)}" style="color:inherit">${esc(c.email)}</a>${c.phone ? "<br>" + esc(c.phone) : ""}
        ${o.tracking ? `<br><span class="muted">Tracking: ${esc(o.tracking)}</span>` : ""}</div>
    </div>
    <div class="actions">
      ${open ? btn("paid", "Payment received") : ""}
      ${open || o.status === "paid"
        ? `<input placeholder="Tracking number (optional)" data-track="${esc(o.no)}" value="${esc(o.tracking || "")}">${btn("shipped", "Mark shipped")}${btn("cancelled", "Cancel", "line")}`
        : btn("awaiting_payment", "Reopen", "line")}
    </div>
    <details><summary>History</summary>${o.history.map(h => `<div class="muted">${when(h.at)} — ${esc(STATUS[h.status] || h.status)} (${esc(h.by)})</div>`).join("")}</details>
  </article>`;
}

function view() {
  const list = orders.filter(o => inTab(o, tab));
  root.innerHTML = `
  <header>
    <div class="logo">LOMMIE · Orders</div>
    <div class="actions"><button class="btn line" id="refresh">Refresh</button><button class="btn line" id="logout">Log out</button></div>
  </header>
  <nav class="tabs">${TABS.map(([k, l]) => `<button class="${k === tab ? "on" : ""}" data-tab="${k}">${l}<b>${orders.filter(o => inTab(o, k)).length}</b></button>`).join("")}</nav>
  ${list.length ? list.map(orderCard).join("") : `<p class="empty">No orders here.</p>`}
  <section class="order" style="margin-top:28px">
    <div class="top"><strong>Email list</strong><span class="muted">${subscribers.length} ${subscribers.length === 1 ? "person" : "people"}</span></div>
    ${subscribers.length ? `<button class="btn line" id="copySubs" style="justify-self:start">Copy all emails</button>` : ""}
  </section>`;
}

root.addEventListener("click", async e => {
  const t = e.target.closest("button"); if (!t) return;
  if (t.dataset.tab) { tab = t.dataset.tab; return view(); }
  if (t.id === "logout") return logout();
  if (t.id === "refresh") { t.disabled = true; try { await load(); toast("Up to date"); } catch (x) { fail(x, t); } return; }
  if (t.id === "copySubs") {
    const text = subscribers.map(s => s.email).join(", ");
    try { await navigator.clipboard.writeText(text); toast("Emails copied"); } catch { prompt("Copy the emails:", text); }
    return;
  }
  if (t.dataset.status) {
    const no = t.dataset.no, status = t.dataset.status;
    const ask = { paid: `Mark ${no} as paid? The customer gets a "payment received" email.`, shipped: `Mark ${no} as shipped? The customer gets a "your order is on its way" email.`, cancelled: `Cancel order ${no}? The customer is not emailed.`, awaiting_payment: `Reopen order ${no}?` }[status];
    if (!confirm(ask)) return;
    const track = root.querySelector(`[data-track="${CSS.escape(no)}"]`);
    t.disabled = true;
    try {
      const r = await api("orders/" + encodeURIComponent(no), { method: "PATCH", body: { status, tracking: track ? track.value : "" } });
      orders = orders.map(o => o.no === no ? r.order : o);
      view();
      toast(r.emailed === true ? "Saved — customer emailed" : r.emailed === false ? "Saved, but the email to the customer failed" : "Saved");
    } catch (x) { fail(x, t); }
  }
});

if (password) load().catch(x => x.status === 401 ? logout("Please log in again.") : loginView(x.message)); else loginView();
