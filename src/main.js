/* ============================================================
   SHOP SETTINGS — products and prices live in src/catalog.js.
   ============================================================ */
import { SHIPPING_USD, PRODUCTS, SIZES, ZELLE, payBy } from "./catalog.js";


const RWF_PER_USD = 1450;   // rate used when a visitor switches to RWF — set your own

const DESC = {
  zip: ["Heavyweight washed fleece", "Paint splatter details", "Two-way metal zip", "Boxy fit — size up for extra room"],
  polo: ["Heavy cotton piqué", "Embroidered script logo", "Ribbed cuffs, button placket", "Regular fit"],
  tee: ["300 GSM heavy cotton", "Full back print and printed sleeves", "Oversized boxy fit", "Size down for a regular fit"],
  set: ["Heavyweight fleece hoodie + wide-leg joggers", "Script LOMMIE chest and leg hit", "Contrast piping seams", "Sold as a full set"],
  pants: ["Lightweight nylon shell", "Oversized outline LOMMIE down the leg", "Elastic waist, wide straight leg", "Relaxed fit — true to size"],
  tracksuit: ["Zip track jacket + matching wide-leg pants", "Embroidered LOMMIE badge", "Contrast piping, elastic cuffs and drawcord hem"],
  hoodie: ["Washed heavyweight fleece", "Script LOMMIE chest hit", "Cropped boxy fit"],
};



const CATEGORIES = [
  ["all", "All"], ["tee", "Faith tees"], ["logotee", "Logo tees"], ["new", "New in"], ["hoodie", "Hoodies"], ["pants", "Track pants"],
];

// products in the hero card stack, and the glow colour each one gives the page
const HERO = ["tee-cross-black", "tee-walk-black", "hoodie-zip-blue", "hoodie-star-red", "pants-purple", "tee-walk-white", "pants-green"];
const DEFAULT_ACCENT = "#ff4d2e";
const ACCENT = {
  "tee-cross-black": "#cfd3dc", "tee-cross-white": "#e4e4e4",
  "tee-arch-red": "#ff2a2a", "tee-arch-brown": "#a86a4c", "tee-arch-black": "#b4b4bc", "tee-arch-white": "#e6e6ea",
  "tee-walk-black": "#b9b9c4", "tee-walk-white": "#e9dcbd",
  "hoodie-star-red": "#ff3b30", "hoodie-star-black": "#c4c4cc",
  "hoodie-zip-brown": "#b5654a", "hoodie-zip-red": "#ff2d4f", "hoodie-zip-black": "#b8b8c8", "hoodie-zip-blue": "#4f8bff", "hoodie-zip-pink": "#ff3fa8",
  "pants-purple": "#8b5cf6", "pants-green": "#22c55e", "pants-black": "#9ca3af", "pants-red": "#ef4444",
};

/* ============================================================ */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const FINE = matchMedia("(hover: hover) and (pointer: fine)").matches;
const root = document.documentElement;
if (!RM) root.classList.add("motion");

const byId = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));
const fullName = p => `${p.name} - ${p.colour}`;
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

/* ---------- money ---------- */
let currency = store.get("lommie-cur", "USD");
const money = usd => currency === "RWF"
  ? (Math.round(usd * RWF_PER_USD / 100) * 100).toLocaleString("en-US") + " RF"
  : "$" + usd.toFixed(2).replace(/\.00$/, "");
const priceHTML = p => `<span class="price">${p.was ? `<span class="sale-price">${money(p.price)}</span><s>${money(p.was)}</s>` : money(p.price)}</span>`;

$("#mmCur").onclick = () => $("#curBtn").click();
$("#curBtn").onclick = () => {
  currency = currency === "USD" ? "RWF" : "USD";
  store.set("lommie-cur", currency);
  $("#curLabel").textContent = $("#mmCur span").textContent = currency;
  $$("[data-price]").forEach(el => { el.innerHTML = priceHTML(byId[el.dataset.price]); });
  renderCart();
  toast(`Prices shown in ${currency}`);
};
$("#curLabel").textContent = $("#mmCur span").textContent = currency;

/* ---------- product card ---------- */
const absUrl = src => new URL(src, document.baseURI).href;
// light copies of a photo, made by scripts/optimize-images.js: s = cart, m = cards, l = product page
const pic = (src, size) => src.replace(/images\/([^/]+)\.\w+$/, `images/opt/$1-${size}.webp`);
const picSet = (src, sizes) => `src="${pic(src, "m")}" srcset="${pic(src, "m")} 720w, ${pic(src, "l")} 1080w" sizes="${sizes}"`;
const CARD = "(max-width: 760px) 50vw, 25vw";
const card = (p, i = 0) => `
  <a class="card" href="#/p/${p.id}" data-reveal style="--d:${i % 4}" data-id="${p.id}">
    <div class="card-img${p.imgs[1] ? " has-alt" : ""}${p.fill ? " fill" : ""}${p.wide ? " wide" : ""}"${p.wide ? ` style="--photo:url(${absUrl(pic(p.imgs[0], "s"))})"` : ""}>
      <img class="main" ${picSet(p.imgs[0], CARD)} alt="${fullName(p)}" loading="lazy">
      ${p.imgs[1] ? `<img class="alt" ${picSet(p.imgs[1], CARD)} alt="" loading="lazy">` : ""}
      ${p.was ? `<span class="badge">Sale</span>` : p.isNew ? `<span class="badge badge-new">New</span>` : ""}
      <span class="choose" data-quick="${p.id}">Choose</span>
    </div>
    <h3>${fullName(p).toUpperCase()}</h3>
    <div data-price="${p.id}">${priceHTML(p)}</div>
  </a>`;

/* ---------- views ---------- */
const app = $("#app");

function homeView() {
  return `
  <section class="hero" id="hero" aria-label="Featured">
    <div class="hero-word" aria-hidden="true"><span>LOMMIE</span><span>LOMMIE</span></div>
    <span class="mark hero-star" aria-hidden="true"></span>
    <div class="hero-inner">
      <div class="hero-copy">
        <span class="hero-tag"><i></i>Drop 02 — Phoenix, Arizona</span>
        <h1 class="hero-title"><span class="w"><span style="--c:0">Worn</span></span> <span class="w"><span style="--c:1">with</span></span><br><span class="w"><span class="accent-word" style="--c:2">faith.</span></span></h1>
        <p class="hero-lead">Heavy fabrics, washed colours and scripture you can wear. Made to start conversations.</p>
        <div class="hero-ctas">
          <a class="btn btn-solid" href="#/shop" data-link>Shop the drop</a>
          <a class="btn btn-line" href="#/shop?c=tee" data-link>Faith tees</a>
        </div>
      </div>
      <div class="stage" id="stage">
        <div class="stage-cards" id="stageCards">
          ${HERO.map((id, i) => { const p = byId[id]; return `<a class="st-card${p.fill ? " fill" : ""}${p.wide ? " wide" : ""}" href="#/p/${id}" data-link data-i="${i}"${p.wide ? ` style="--photo:url(${absUrl(pic(p.imgs[0], "s"))})"` : ""}><img ${picSet(p.imgs[0], "(max-width: 760px) 60vw, 360px")} alt="${fullName(p)}"></a>`; }).join("")}
        </div>
        <div class="stage-bar">
          <button class="st-arrow" data-step="-1" aria-label="Previous product"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button>
          <div class="stage-info">
            <span class="st-count"><b id="stNum">01</b> / ${String(HERO.length).padStart(2, "0")}</span>
            <strong id="stName"></strong>
            <span id="stPrice" data-price="${HERO[0]}"></span>
          </div>
          <button class="st-arrow" data-step="1" aria-label="Next product"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>
        </div>
        <div class="stage-progress"><i id="stProg"></i></div>
      </div>
    </div>
    <a class="hero-scroll" href="#homeProducts" data-scroll>Scroll <span></span></a>
  </section>

  <section class="wrap block" id="homeProducts">
    <div class="block-head" data-reveal data-ghost="DROP 02">
      <h2>Products</h2>
      <a class="link-line" href="#/shop" data-link>View all</a>
    </div>
    <div class="grid">${PRODUCTS.map(card).join("")}</div>
  </section>

  <section class="wrap block">
    <div class="block-head" data-reveal data-ghost="WORN"><h2>Collections</h2></div>
    <div class="collections">
      ${[["tee", "Faith Tees", "images/tee-walk-white.jpg"], ["pants", "Track Pants", "images/pants-purple.jpg"], ["hoodie", "Hoodies", "images/hoodie-zip-blue.webp"]]
        .map(([c, t, img], i) => `
        <a class="coll" href="#/shop?c=${c}" data-reveal style="--d:${i}">
          <img ${picSet(img, "(max-width: 760px) 100vw, 33vw")} alt="" loading="lazy">
          <span class="coll-label">${t}<svg viewBox="0 0 24 24"><path d="M4 12h15M13 6l6 6-6 6"/></svg></span>
        </a>`).join("")}
    </div>
  </section>

  <section class="faith" id="faith">
    <div class="faith-img" data-reveal><img ${picSet("images/tee-walk-black.jpg", "(max-width: 760px) 100vw, 50vw")} alt="Walk With You Tee in black, back print" loading="lazy"></div>
    <div class="faith-copy" data-reveal data-ghost="FAITH">
      <span class="eyebrow">The faith collection</span>
      <blockquote id="verse" data-text="Lord. I will fear no evil as I walk with you…">Lord. I will fear no evil as I walk with you…</blockquote>
      <p>Oversized heavy tees with full back prints. Scripture you can wear, made to start conversations.</p>
      <a class="btn btn-solid" href="#/shop?c=tee" data-link>Shop faith tees</a>
    </div>
  </section>
`;
}

function shopView(cat) {
  const list = cat === "all" ? PRODUCTS : cat === "new" ? PRODUCTS.filter(p => p.isNew) : PRODUCTS.filter(p => p.cat === cat);
  const label = (CATEGORIES.find(c => c[0] === cat) || CATEGORIES[0])[1];
  return `
  <section class="wrap block shop">
    <div class="block-head" data-reveal data-ghost="SHOP">
      <h1>${cat === "all" ? "Products" : label}</h1>
      <span class="muted">${list.length} products</span>
    </div>
    <div class="filters" role="tablist">
      ${CATEGORIES.map(([c, t]) => `<a href="#/shop${c === "all" ? "" : "?c=" + c}" class="chip${c === cat ? " on" : ""}" data-link>${t}</a>`).join("")}
    </div>
    <div class="grid">${list.map(card).join("")}</div>
  </section>`;
}

function productView(p) {
  const more = PRODUCTS.filter(x => x.id !== p.id && (x.cat === p.cat || x.isNew)).slice(0, 4);
  const acc = [
    ["Product description", `<ul>${(p.desc || DESC[p.cat]).map(d => `<li>${d}</li>`).join("")}</ul><p>Designed by LOMMIE.</p>`],
    ["Product care", "<p>Wash cold, inside out. Do not tumble dry. Iron on the reverse side only, never directly on prints.</p>"],
    ["Shipping and return policy", "<p>Orders ship within 2–4 working days. Unworn items can be returned within 14 days.</p>"],
    ["Size guide", `<table class="sizes-table"><tr><th></th>${SIZES.map(s => `<th>${s}</th>`).join("")}</tr><tr><td>Chest (cm)</td><td>56</td><td>59</td><td>62</td><td>65</td></tr><tr><td>Length (cm)</td><td>68</td><td>70</td><td>72</td><td>74</td></tr></table>`],
  ];
  return `
  <section class="wrap pdp">
    <div class="gallery">
      <div class="gallery-main${p.fill ? " fill" : ""}${p.wide ? " wide" : ""}" id="galMain"${p.wide ? ` style="--photo:url(${absUrl(pic(p.imgs[0], "s"))})"` : ""}>
        ${p.imgs.map((src, i) => `<img ${picSet(src, "(max-width: 960px) 100vw, 60vw")} alt="${fullName(p)}${i ? " — back" : ""}" class="${i === 0 ? "on" : ""}" ${i === 0 ? 'style="view-transition-name:product-img"' : ""}>`).join("")}
        ${p.imgs.length > 1 ? `<span class="pill" id="galCount">1 / ${p.imgs.length}</span>
          <button class="gal-arrow prev" aria-label="Previous photo" data-gal="-1"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button>
          <button class="gal-arrow next" aria-label="Next photo" data-gal="1"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>` : ""}
      </div>
      ${p.imgs.length > 1 ? `<div class="thumbs">${p.imgs.map((src, i) => `<button class="${i === 0 ? "on" : ""}" data-thumb="${i}" aria-label="Photo ${i + 1}"><img src="${pic(src, "s")}" alt=""></button>`).join("")}</div>` : ""}
    </div>
    <div class="info">
      <h1 class="pdp-title">${fullName(p).toUpperCase()}</h1>
      <div class="pdp-price" data-price="${p.id}">${priceHTML(p)}</div>
      <hr>
      <p class="opt">Color <span>${p.colour}</span></p>
      <p class="opt">Size</p>
      <div class="size-row" id="sizeRow">${SIZES.map((s, i) => `<button class="${i === 1 ? "on" : ""}" data-size="${s}">${s}</button>`).join("")}</div>
      <div class="buy-row">
        <div class="qty"><button data-q="-1" aria-label="Decrease quantity">−</button><span id="qty">1</span><button data-q="1" aria-label="Increase quantity">+</button></div>
        <button class="btn btn-solid add" id="addBtn"><span>Add to cart</span></button>
      </div>
      <div class="accordion">
        ${acc.map(([t, body], i) => `
          <div class="acc${i === 0 ? " open" : ""}">
            <button class="acc-head" aria-expanded="${i === 0}">${t.toUpperCase()}<i></i></button>
            <div class="acc-body"><div>${body}</div></div>
          </div>`).join("")}
      </div>
    </div>
  </section>
  <section class="wrap block">
    <div class="block-head" data-reveal data-ghost="MORE"><h2>You may also like</h2></div>
    <div class="grid">${more.map(card).join("")}</div>
  </section>`;
}

/* ---------- checkout ---------- */
// Cash App charges in dollars, so checkout always shows USD
const usd = n => "$" + n.toFixed(2);
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const cartSum = () => cart.reduce((s, l) => s + l.qty * byId[l.id].price, 0);
const cartSig = () => JSON.stringify(cart.map(l => [l.id, l.size, l.qty]));

// the order waits in this tab only, so nobody's address stays saved in the browser
let order = null;
try { order = JSON.parse(sessionStorage.getItem("lommie-order")); } catch {}
if (order && (!order.token || !Array.isArray(order.items))) order = null;   // left over from the old checkout
const saveOrder = o => { order = o; try { o ? sessionStorage.setItem("lommie-order", JSON.stringify(o)) : sessionStorage.removeItem("lommie-order"); } catch {} };

// talk to the shop's server (server/app.js)
async function api(path, body) {
  let res, data = {};
  try {
    res = await fetch("/api/" + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout ? AbortSignal.timeout(25000) : undefined,
    });
    data = await res.json().catch(() => ({}));
  } catch { throw new Error("We couldn't reach the shop. Check your connection and try again."); }
  if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
  return data;
}
const busy = (btn, label) => { btn.disabled = !!label; if (label) { btn.dataset.label = btn.textContent; btn.textContent = label; } else if (btn.dataset.label) btn.textContent = btn.dataset.label; };
const showError = (el, msg) => { el.textContent = msg; el.hidden = !msg; };

const summaryView = () => `
  <h2>Order summary</h2>
  ${cart.map(l => { const p = byId[l.id]; return `
    <div class="co-line"><span class="co-pic"><img src="${pic(p.imgs[0], "s")}" alt=""><b>${l.qty}</b></span>
      <div><strong>${fullName(p)}</strong><span class="muted">Size ${l.size}</span></div><span>${usd(p.price * l.qty)}</span></div>`; }).join("")}
  <div class="co-row"><span>Subtotal</span><span>${usd(cartSum())}</span></div>
  <div class="co-row"><span>Shipping</span><span>${SHIPPING_USD ? usd(SHIPPING_USD) : "Included"}</span></div>
  <div class="co-row co-total"><span>Total</span><span>${usd(cartSum() + SHIPPING_USD)}</span></div>`;

const field = (name, label, auto, extra = "") => `<label class="field"><span>${label}</span><input name="${name}" autocomplete="${auto}" ${extra}></label>`;
const coSteps = n => `<ol class="co-steps">${["Cart", "Details", "Payment"].map((t, i) => `<li class="${i < n ? "done" : i === n ? "on" : ""}"${i === n ? ' aria-current="step"' : ""}>${t}</li>`).join("")}</ol>`;

function checkoutView() {
  if (!cart.length) return `<section class="wrap block co-empty"><span class="mark"></span><h1>Your cart is empty</h1><p>Add something you like, then come back to check out.</p><a class="btn btn-solid" href="#/shop">Shop products</a></section>`;
  return `
  <section class="wrap checkout">
    <form id="coForm" class="co-form">
      ${coSteps(1)}
      <h1>Checkout</h1>
      <h2>Contact</h2>
      <div class="fields">
        ${field("email", "Email", "email", 'type="email" required maxlength="120"')}
        ${field("phone", "Phone (optional)", "tel", 'type="tel" maxlength="30"')}
      </div>
      <h2>Delivery</h2>
      <div class="fields">
        ${field("name", "Full name", "name", 'required maxlength="80"')}
        ${field("address", "Address", "street-address", 'required maxlength="160"')}
        ${field("city", "City", "address-level2", 'required maxlength="60"')}
        ${field("state", "State", "address-level1", 'required maxlength="40"')}
        ${field("zip", "ZIP code", "postal-code", 'required maxlength="12"')}
        ${field("country", "Country", "country-name", 'required maxlength="60" value="United States"')}
      </div>
      <h2>Payment</h2>
      <div class="pay-method"><i class="cash-badge">$</i><i class="cash-badge zelle">Z</i><div><strong>Cash App or Zelle</strong><span class="muted">You'll choose and pay in the next step.</span></div></div>
      <label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
      <p class="form-error" id="coError" role="alert" hidden></p>
      <button class="btn btn-solid full" type="submit">Continue to payment</button>
    </form>
    <aside class="co-summary" id="coSummary">${summaryView()}</aside>
  </section>`;
}

function payView() {
  const o = order;
  if (o.sent) return `
  <section class="wrap block co-empty">
    <span class="mark"></span>
    <h1>Thank you, ${esc(o.to.name.split(" ")[0])}</h1>
    <p>Order <strong>${esc(o.no)}</strong> will be confirmed once we see your ${usd(o.total)} payment on ${payBy(o.method).app}. Keep your ${payBy(o.method).app} receipt.</p>
    ${o.emailed && o.emailed.customer ? `<p class="notice ok">We emailed a confirmation to ${esc(o.to.email)}.</p>`
      : `<p class="notice">Your order is saved. Keep your order number <strong>${esc(o.no)}</strong> in case you need to contact us.</p>`}
    <a class="btn btn-solid" href="#/shop">Keep shopping</a>
  </section>`;
  const zelle = o.method === "zelle";
  return `
  <section class="wrap pay">
    ${coSteps(2)}
    <span class="eyebrow">Order ${esc(o.no)}</span>
    <h1>Pay ${usd(o.total)}</h1>
    <p>Your order is saved. Pay with Cash App or Zelle, then tell us you've paid.</p>
    <div class="pay-step"><b>1</b><div>
      <h2>Choose how to pay</h2>
      <div class="pay-tabs" role="radiogroup" aria-label="Payment method">
        <label><input type="radio" name="method" value="cash"${zelle ? "" : " checked"}><i class="cash-badge">$</i>Cash App</label>
        <label><input type="radio" name="method" value="zelle"${zelle ? " checked" : ""}><i class="cash-badge zelle">Z</i>Zelle</label>
      </div>
      <p>Write your order number in the payment note:</p>
      <div class="pay-actions"><code class="order-no" id="orderNo">${esc(o.no)}</code><button class="btn btn-line" id="copyOrder">Copy</button></div>
      <div data-method="cash"${zelle ? " hidden" : ""}>
      <p>Send exactly <strong>${usd(o.total)}</strong> to <strong>${esc(o.cashtag)}</strong>.</p>
      <a class="btn btn-cash full" id="cashBtn" href="${esc(o.payLink)}" target="_blank" rel="noopener noreferrer">Pay ${usd(o.total)} with Cash App</a>
      </div>
      <div data-method="zelle"${zelle ? "" : " hidden"}>
        <p>In your bank's app, open Zelle and send exactly <strong>${usd(o.total)}</strong> to this number, or scan the code. Check that the name shown is <strong>${esc(ZELLE.name)}</strong>.</p>
        <div class="pay-actions"><code class="order-no" id="zelleNo">${esc(ZELLE.phone)}</code><button class="btn btn-line" id="copyZelle">Copy</button></div>
        <img class="zelle-qr" src="${ZELLE.qr}" width="220" height="220" alt="Zelle QR code to pay ${esc(ZELLE.name)} at ${esc(ZELLE.phone)}">
      </div>
    </div></div>
    <div class="pay-step"><b>2</b><div>
      <h2>Tell us you've paid</h2>
      <p>We'll check the payment and email you a confirmation.</p>
    </div></div>
    <ul class="pay-items">${o.items.map(l => `<li><span>${l.qty} × ${esc(l.name)}, size ${esc(l.size)}</span><span>${usd(l.price * l.qty / 100)}</span></li>`).join("")}</ul>
    <p class="form-error" id="payError" role="alert" hidden></p>
    <button class="btn btn-solid full" id="paidBtn">I've sent the payment</button>
    <a class="link-line" href="#/checkout">Edit my details</a>
  </section>`;
}

function bindCheckout() {
  const f = $("#coForm"); if (!f) return;
  if (order) Object.entries(order.to).forEach(([k, v]) => { if (f.elements[k]) f.elements[k].value = v; });
  const err = $("#coError"), btn = f.querySelector('[type="submit"]');
  f.onsubmit = async e => {
    e.preventDefault();
    if (btn.disabled) return;
    const blank = [...f.elements].find(i => i.required && !i.value.trim());
    if (blank) { blank.value = ""; blank.reportValidity(); return; }
    const v = Object.fromEntries([...new FormData(f)].map(([k, x]) => [k, String(x).trim()]));
    const to = { email: v.email, phone: v.phone, name: v.name, address: v.address, city: v.city, state: v.state, zip: v.zip, country: v.country };
    const sig = cartSig();
    const again = order && !order.sent ? { no: order.no, token: order.token } : {};
    showError(err, ""); busy(btn, "Saving your order…");
    try {
      const r = await api("orders", {
        ...again,
        items: cart.map(l => ({ id: l.id, size: l.size, qty: l.qty })),
        contact: { email: to.email, phone: to.phone },
        ship: { name: to.name, address: to.address, city: to.city, state: to.state, zip: to.zip, country: to.country },
        website: v.website || "",
      });
      saveOrder({ no: r.no, token: r.token, items: r.items, total: r.total, payLink: r.payLink, cashtag: r.cashtag, method: order && !order.sent ? order.method : undefined, to, sig });
      // the address may already say #/pay when the cart changed on the payment page
      if (location.hash === "#/pay") { render(); scrollTo({ top: 0, behavior: "instant" }); } else location.hash = "#/pay";
    } catch (x) {
      busy(btn); showError(err, x.message);
    }
  };
}

function bindPay() {
  const copyBtn = (btn, box, name) => { if ($(btn)) $(btn).onclick = async () => {
    try { await navigator.clipboard.writeText($(box).textContent); toast(`${name} copied`); }
    catch {
      // phones on a plain http address have no clipboard API: select the text and use the older copy command
      getSelection().selectAllChildren($(box));
      let ok = false;
      try { ok = document.execCommand("copy"); } catch {}
      if (ok) getSelection().removeAllRanges();
      toast(ok ? `${name} copied` : "Number selected — copy it from the menu");
    }
  }; };
  copyBtn("#copyOrder", "#orderNo", "Order number");
  copyBtn("#copyZelle", "#zelleNo", "Zelle number");
  // the chosen way to pay is remembered, and sent with "I've sent the payment"
  document.querySelectorAll('.pay-tabs input').forEach(i => i.onchange = () => {
    saveOrder({ ...order, method: i.value });
    document.querySelectorAll("[data-method]").forEach(d => d.hidden = d.dataset.method !== i.value);
  });
  const paid = $("#paidBtn");
  if (paid) paid.onclick = async () => {
    if (paid.disabled) return;
    const err = $("#payError");
    showError(err, ""); busy(paid, "Sending…");
    try {
      const r = await api(`orders/${encodeURIComponent(order.no)}/paid`, { token: order.token, method: order.method || "cash" });
      saveOrder({ ...order, sent: true, emailed: r.emailed });
      cart = []; saveCart(); renderCart(); render(); scrollTo({ top: 0, behavior: "instant" });
    } catch (x) {
      busy(paid); showError(err, x.message);
    }
  };
}

/* ---------- router ---------- */
let lastRoute = "";
function parse() {
  const h = location.hash.replace(/^#/, "") || "/";
  if (h.startsWith("/p/")) return { view: "product", id: h.slice(3) };
  if (h.startsWith("/shop")) return { view: "shop", cat: new URLSearchParams(h.split("?")[1] || "").get("c") || "all" };
  if (h.startsWith("/checkout")) return { view: "checkout" };
  if (h.startsWith("/pay")) return { view: order && (order.sent || order.sig === cartSig()) ? "pay" : "checkout" };
  return { view: "home" };
}

function render() {
  const r = parse();
  const key = location.hash || "#/";
  if (!location.hash.startsWith("#/") && location.hash) return;   // in-page anchors (#contact etc.)
  stopHero();
  const p = r.view === "product" ? byId[r.id] : null;
  setAccent(p ? ACCENT[p.id] || DEFAULT_ACCENT : DEFAULT_ACCENT);
  app.innerHTML = r.view === "product" && p ? productView(p) : r.view === "shop" ? shopView(r.cat) : r.view === "checkout" ? checkoutView() : r.view === "pay" ? payView() : homeView();
  document.title = p ? `${fullName(p)} – LOMMIE` : r.view === "shop" ? "Shop – LOMMIE" : r.view === "checkout" ? "Checkout – LOMMIE" : r.view === "pay" ? "Payment – LOMMIE" : "LOMMIE — Streetwear";
  $$("[data-link]", $("#nav")).forEach(a => {
    const href = a.getAttribute("href");
    a.classList.toggle("active", href === "#/" ? r.view === "home" : href === "#/shop" && r.view !== "home");
  });
  if (key !== lastRoute) scrollTo({ top: 0, behavior: "instant" });
  lastRoute = key;
  if (r.view === "home") startHero();
  if (p) bindProduct(p);
  if (r.view === "checkout") bindCheckout();
  if (r.view === "pay") bindPay();
  observe();
  splitHeads();
}

// page changes cross-fade; a product photo morphs from its card into the product page where supported
let morphFrom = null;
function go() {
  closeMenu();
  if (RM || !document.startViewTransition) {
    if (!RM) { app.classList.remove("enter"); void app.offsetWidth; app.classList.add("enter"); }
    return render();
  }
  if (morphFrom) morphFrom.style.viewTransitionName = "product-img";
  const vt = document.startViewTransition(() => { if (morphFrom) morphFrom.style.viewTransitionName = ""; morphFrom = null; render(); });
  // a transition can be skipped (e.g. hidden tab); the page still updates, so ignore that
  [vt.ready, vt.finished, vt.updateCallbackDone].forEach(p => p.catch(() => {}));
}
addEventListener("hashchange", go);
document.addEventListener("click", e => {
  const c = e.target.closest(".card");
  if (c && !e.target.closest("[data-quick]")) morphFrom = c.querySelector("img.main");
  const s = e.target.closest("[data-scroll]");
  if (s) {
    e.preventDefault(); closeMenu();
    $(s.getAttribute("href"))?.scrollIntoView({ behavior: RM ? "auto" : "smooth" });
  }
});

/* ---------- hero: 3D card stack ---------- */
let heroTimer = 0, heroIdx = 0, heroPaused = false;
const SLIDE_MS = 2500;
const setAccent = c => root.style.setProperty("--accent", c);
function showSlide(i) {
  const cards = $$("#stageCards .st-card"); if (!cards.length) return;
  const n = cards.length;
  heroIdx = (i + n) % n;
  cards.forEach((c, k) => {
    let pos = k - heroIdx;
    if (pos > n / 2) pos -= n;
    if (pos < -n / 2) pos += n;
    const a = Math.abs(pos);
    c.style.setProperty("--pos", pos);
    c.style.setProperty("--abs", a);
    c.classList.toggle("on", pos === 0);
    c.classList.toggle("gone", a > 2);
    c.tabIndex = pos === 0 ? 0 : -1;
  });
  const p = byId[HERO[heroIdx]];
  $("#stNum").textContent = String(heroIdx + 1).padStart(2, "0");
  const nm = $("#stName");
  nm.textContent = fullName(p);
  nm.classList.remove("in"); void nm.offsetWidth; nm.classList.add("in");
  const pr = $("#stPrice");
  pr.dataset.price = p.id;
  pr.innerHTML = priceHTML(p);
  setAccent(ACCENT[p.id] || DEFAULT_ACCENT);
  const prog = $("#stProg");
  prog.classList.remove("run"); void prog.offsetWidth;
  if (!RM) prog.classList.add("run");
  clearTimeout(heroTimer);
  if (!RM && !heroPaused) heroTimer = setTimeout(() => showSlide(heroIdx + 1), SLIDE_MS);
}
function startHero() {
  root.style.setProperty("--slide-ms", SLIDE_MS + "ms");
  heroPaused = false;
  showSlide(0);
  const stage = $("#stage"), cards = $("#stageCards");
  // a side card turns to the front instead of opening the product
  cards.addEventListener("click", e => {
    const c = e.target.closest(".st-card");
    if (c && !c.classList.contains("on")) { e.preventDefault(); e.stopPropagation(); showSlide(+c.dataset.i); }
  }, true);
  stage.addEventListener("click", e => { const b = e.target.closest("[data-step]"); if (b) showSlide(heroIdx + +b.dataset.step); });
  stage.addEventListener("keydown", e => { if (e.key === "ArrowLeft") showSlide(heroIdx - 1); if (e.key === "ArrowRight") showSlide(heroIdx + 1); });
  if (FINE) {
    // tilt the stack toward the mouse (it keeps rotating)
    stage.addEventListener("pointermove", e => {
      const r = cards.getBoundingClientRect();
      cards.style.setProperty("--ry", (((e.clientX - r.left) / r.width - .5) * 16).toFixed(2) + "deg");
      cards.style.setProperty("--rx", ((.5 - (e.clientY - r.top) / r.height) * 10).toFixed(2) + "deg");
    });
    stage.addEventListener("pointerleave", () => {
      cards.style.setProperty("--rx", "0deg"); cards.style.setProperty("--ry", "0deg");
    });
  }
  // swipe on phones
  let sx = null;
  stage.addEventListener("touchstart", e => { sx = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener("touchend", e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) showSlide(heroIdx + (dx < 0 ? 1 : -1)); sx = null; });
}
function stopHero() { clearTimeout(heroTimer); }

/* ---------- product page ---------- */
function bindProduct(p) {
  let size = "M", qty = 1, img = 0;
  const imgs = $$("#galMain > img");
  const setImg = i => {
    img = (i + imgs.length) % imgs.length;
    imgs.forEach((el, k) => el.classList.toggle("on", k === img));
    $$(".thumbs button").forEach((b, k) => b.classList.toggle("on", k === img));
    const c = $("#galCount"); if (c) c.textContent = `${img + 1} / ${imgs.length}`;
  };
  app.onclick = e => {
    const t = e.target;
    const sb = t.closest("[data-size]");
    if (sb) { size = sb.dataset.size; $$("#sizeRow button").forEach(b => b.classList.toggle("on", b === sb)); }
    const q = t.closest("[data-q]");
    if (q) { qty = Math.max(1, Math.min(9, qty + +q.dataset.q)); $("#qty").textContent = qty; }
    const g = t.closest("[data-gal]"); if (g) setImg(img + +g.dataset.gal);
    const th = t.closest("[data-thumb]"); if (th) setImg(+th.dataset.thumb);
    const h = t.closest(".acc-head");
    if (h) { const a = h.parentElement; a.classList.toggle("open"); h.setAttribute("aria-expanded", a.classList.contains("open")); }
    if (t.closest("#addBtn")) addToCart(p.id, size, qty, imgs[img]);
  };
  // zoom the photo toward the mouse
  const main = $("#galMain");
  if (FINE) {
    main.addEventListener("pointermove", e => {
      const r = main.getBoundingClientRect();
      main.style.setProperty("--zx", ((e.clientX - r.left) / r.width * 100) + "%");
      main.style.setProperty("--zy", ((e.clientY - r.top) / r.height * 100) + "%");
    });
  }
}
// "Choose" on a card opens the product page; nothing extra needed. Reset handler on other views:
addEventListener("hashchange", () => { if (parse().view !== "product") app.onclick = null; });

/* ---------- cart ---------- */
let cart = store.get("lommie-cart", []);
const saveCart = () => store.set("lommie-cart", cart);

function addToCart(id, size, qty = 1, fromImg) {
  const line = cart.find(l => l.id === id && l.size === size);
  if (line) line.qty += qty; else cart.push({ id, size, qty });
  saveCart(); renderCart();
  fly(fromImg);
  const b = $("#addBtn");
  if (b) { b.classList.add("added"); b.querySelector("span").textContent = "Added ✓"; setTimeout(() => { b.classList.remove("added"); b.querySelector("span").textContent = "Add to cart"; }, 1600); }
  toast(`${fullName(byId[id])} (${size}) added to cart`);
}

function renderCart() {
  cart = cart.filter(l => byId[l.id]);
  const n = cart.reduce((s, l) => s + l.qty, 0);
  const c = $("#cartCount");
  c.textContent = n; c.classList.toggle("show", n > 0);
  $("#subtotal").textContent = money(cart.reduce((s, l) => s + l.qty * byId[l.id].price, 0));
  $("#cartItems").innerHTML = cart.length ? cart.map((l, i) => {
    const p = byId[l.id];
    return `<div class="line">
      <img src="${pic(p.imgs[0], "s")}" alt="">
      <div><strong>${fullName(p)}</strong><span class="muted">Size ${l.size}</span>
        <div class="qty small-qty"><button data-cq="${i}" data-d="-1" aria-label="Decrease">−</button><span>${l.qty}</span><button data-cq="${i}" data-d="1" aria-label="Increase">+</button></div></div>
      <div class="line-end"><span>${money(p.price * l.qty)}</span><button class="link-line" data-rm="${i}">Remove</button></div>
    </div>`;
  }).join("") : `<div class="empty"><span class="mark"></span><p>Your cart is empty</p><a class="btn btn-solid" href="#/shop" data-link>Continue shopping</a></div>`;
  // keep an open checkout page in step with the cart
  const sum = $("#coSummary");
  if (sum) { if (cart.length) sum.innerHTML = summaryView(); else render(); }
  if ($(".pay") && parse().view !== "pay") render();
}
$("#cartItems").addEventListener("click", e => {
  const q = e.target.closest("[data-cq]");
  if (q) { const l = cart[+q.dataset.cq]; l.qty += +q.dataset.d; if (l.qty < 1) cart.splice(+q.dataset.cq, 1); }
  const r = e.target.closest("[data-rm]"); if (r) cart.splice(+r.dataset.rm, 1);
  if (q || r) { saveCart(); renderCart(); }
  if (e.target.closest("[data-link]")) closeCart();
});

const drawer = $("#drawer"), scrim = $("#scrim");
const openCart = () => { drawer.classList.add("open"); scrim.classList.add("on"); drawer.setAttribute("aria-hidden", "false"); };
const closeCart = () => { drawer.classList.remove("open"); scrim.classList.remove("on"); drawer.setAttribute("aria-hidden", "true"); };
$("#cartBtn").onclick = openCart;
$("#closeCart").onclick = closeCart;
scrim.onclick = () => { closeCart(); closeSearch(); };
$("#checkout").onclick = () => { if (!cart.length) return toast("Your cart is empty"); closeCart(); location.hash = "#/checkout"; };

// a small photo flies into the cart icon
function fly(img) {
  const bag = $("#cartBtn"), c = $("#cartCount");
  const bump = () => { bag.classList.remove("bump"); void bag.offsetWidth; bag.classList.add("bump"); };
  if (RM || !img) return bump();
  const a = img.getBoundingClientRect(), b = bag.getBoundingClientRect();
  const f = img.cloneNode(); f.className = "fly"; f.removeAttribute("style");
  Object.assign(f.style, { left: a.left + "px", top: a.top + "px", width: a.width + "px", height: a.height + "px" });
  document.body.append(f);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  f.animate([
    { transform: "translate(0,0) scale(1)", opacity: 1, borderRadius: "0px" },
    { transform: `translate(${dx * .6}px,${dy * .4 - 80}px) scale(.35)`, opacity: 1, borderRadius: "40px", offset: .6 },
    { transform: `translate(${dx}px,${dy}px) scale(.04)`, opacity: .3, borderRadius: "50%" },
  ], { duration: 850, easing: "cubic-bezier(.6,0,.3,1)" }).onfinish = () => { f.remove(); bump(); c.classList.remove("pop"); void c.offsetWidth; c.classList.add("pop"); };
}

/* ---------- search ---------- */
const search = $("#search"), sInput = $("#searchInput");
const openSearch = () => { search.classList.add("open"); scrim.classList.add("on"); search.setAttribute("aria-hidden", "false"); setTimeout(() => sInput.focus(), 200); runSearch(); };
const closeSearch = () => { search.classList.remove("open"); if (!drawer.classList.contains("open")) scrim.classList.remove("on"); search.setAttribute("aria-hidden", "true"); };
function runSearch() {
  const q = sInput.value.trim().toLowerCase();
  const list = (q ? PRODUCTS.filter(p => (fullName(p) + " " + p.cat).toLowerCase().includes(q)) : PRODUCTS.filter(p => p.isNew)).slice(0, 6);
  $("#searchResults").innerHTML = (q ? "" : `<p class="eyebrow">Popular right now</p>`) + (list.length
    ? list.map((p, i) => `<a href="#/p/${p.id}" class="result" style="--d:${i}"><img src="${pic(p.imgs[0], "s")}" alt=""><span>${fullName(p)}</span><span data-price="${p.id}">${priceHTML(p)}</span></a>`).join("")
    : `<p class="muted">No products match “${sInput.value}”.</p>`);
}
$("#searchBtn").onclick = openSearch;
$("#closeSearch").onclick = closeSearch;
sInput.addEventListener("input", runSearch);
$("#searchResults").addEventListener("click", e => { if (e.target.closest("a")) closeSearch(); });
addEventListener("keydown", e => { if (e.key === "Escape") { closeSearch(); closeCart(); closeMenu(); } });

/* ---------- mobile menu ---------- */
const burger = $("#burger"), menu = $("#mobileMenu");
function closeMenu() { menu.classList.remove("open"); burger.classList.remove("x"); burger.setAttribute("aria-expanded", "false"); }
burger.onclick = () => { const o = !menu.classList.contains("open"); menu.style.top = nav.getBoundingClientRect().bottom + "px"; menu.classList.toggle("open", o); burger.classList.toggle("x", o); burger.setAttribute("aria-expanded", o); };

/* ---------- small things ---------- */
let toastT;
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2400); }
$("#emailForm").onsubmit = async e => {
  e.preventDefault();
  const f = e.target, btn = f.querySelector("button"), input = f.querySelector("input");
  if (btn.disabled) return;
  btn.disabled = true;
  try { await api("subscribe", { email: input.value.trim() }); f.reset(); toast("You're on the list ✦"); }
  catch (x) { toast(x.message); }
  btn.disabled = false;
};
$("#yr").textContent = new Date().getFullYear();

// announcement bar: messages slide up one after another
const ann = $$("#announce p");
let annI = 0;
ann[0].classList.add("on");
if (!RM) setInterval(() => { ann[annI].classList.replace("on", "out"); const prev = annI; setTimeout(() => ann[prev].classList.remove("out"), 700); annI = (annI + 1) % ann.length; ann[annI].classList.add("on"); }, 3500);

/* ---------- scroll reveals ---------- */
// a product waits for its photo (at most 0.7s), so the photo never pops in halfway through
function reveal(el) {
  const img = el.matches(".card") && $("img.main", el);
  const show = () => el.classList.add("in");
  if (!img || (img.complete && img.naturalWidth)) return show();
  img.addEventListener("load", show, { once: true });
  img.addEventListener("error", show, { once: true });
  setTimeout(show, 700);
}
const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { io.unobserve(e.target); reveal(e.target); }
}), { threshold: 0, rootMargin: "0px 0px 10% 0px" }) : null;
function observe() { $$("[data-reveal]:not(.in)").forEach(el => io ? io.observe(el) : el.classList.add("in")); }

// headings rise in word by word
function splitHeads() {
  if (RM) return;
  $$(".block-head h2:not(.split), .block-head h1:not(.split), .email-block h2:not(.split)").forEach(h => {
    h.setAttribute("aria-label", h.textContent);
    h.innerHTML = h.textContent.split(" ").map((w, i) => `<span class="w" aria-hidden="true"><span style="--c:${i}">${w}</span></span>`).join(" ");
    h.classList.add("split");
  });
}

// faith verse types itself out when it scrolls into view
const verseIO = "IntersectionObserver" in window && !RM ? new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  verseIO.unobserve(e.target);
  const el = e.target, txt = el.dataset.text;
  el.innerHTML = [...txt].map((ch, i) => `<span style="--c:${i}">${ch}</span>`).join("");
  el.classList.add("typing");
}), { threshold: .5 }) : null;
new MutationObserver(() => { const v = $("#verse:not(.typing)"); if (v && verseIO) verseIO.observe(v); }).observe(app, { childList: true });

/* ---------- one animation loop: nav, star spin, hero parallax, background spotlight ---------- */
const nav = $("#nav"), navMark = $("#navMark"), fx = $("#fx");
let lastY = scrollY, vel = 0, spin = 0, mx = -100, my = -100, cx = -100, cy = -100;
const SPOT = FINE && !RM;
if (SPOT) addEventListener("pointermove", e => { mx = e.clientX; my = e.clientY; });
function frame() {
  const y = scrollY, dy = y - lastY;
  lastY = y;
  vel += (dy - vel) * .1;
  nav.classList.toggle("scrolled", y > 10);
  if (Math.abs(dy) > 2) nav.classList.toggle("hide", dy > 0 && y > 300 && !menu.classList.contains("open"));
  // the star turns as you scroll
  spin += vel * .35;
  navMark.style.transform = `rotate(${spin.toFixed(1)}deg)`;
  fx.style.setProperty("--spin", (spin * .4).toFixed(1) + "deg");
  const hero = $("#hero");
  if (hero && y < innerHeight) {
    hero.style.setProperty("--py", (y * .35).toFixed(1) + "px");
    hero.style.setProperty("--fade", Math.max(0, 1 - y / (innerHeight * .8)).toFixed(3));
    hero.style.setProperty("--hx", (-y * .5).toFixed(1) + "px");
  }
  if (SPOT) {
    cx += (mx - cx) * .2; cy += (my - cy) * .2;
    fx.style.setProperty("--mx", cx.toFixed(0) + "px"); fx.style.setProperty("--my", cy.toFixed(0) + "px");
  }
  requestAnimationFrame(frame);
}
if (!RM) requestAnimationFrame(frame);
else addEventListener("scroll", () => nav.classList.toggle("scrolled", scrollY > 10), { passive: true });

/* ---------- intro (once per visit) ---------- */
const loader = $("#loader");
let seen = false;
try { seen = sessionStorage.getItem("lommie-intro") === "1"; sessionStorage.setItem("lommie-intro", "1"); } catch {}
if (RM || seen) { loader.remove(); root.classList.add("ready"); }
else setTimeout(() => { loader.classList.add("done"); root.classList.add("ready"); setTimeout(() => loader.remove(), 1100); }, 1500);

render();
renderCart();
