/* ============================================================
   EDIT YOUR SHOP HERE — prices, names, photos and descriptions.
   Prices are placeholders in US dollars. "was" is the old price:
   when it is set, the product shows a "Sale" badge.
   ============================================================ */
const RWF_PER_USD = 1450;   // rate used when a visitor switches to RWF — set your own

const DESC = {
  knit: ["Soft brushed fuzzy knit", "Embroidered script logo on the chest", "Large star mark on the back", "Relaxed fit with dropped shoulders"],
  zip: ["Heavyweight washed fleece", "Paint splatter details", "Two-way metal zip", "Boxy fit — size up for extra room"],
  polo: ["Heavy cotton piqué", "Embroidered script logo", "Ribbed cuffs, button placket", "Regular fit"],
  tee: ["300 GSM heavy cotton", "Full back print and printed sleeves", "Oversized boxy fit", "Size down for a regular fit"],
  set: ["Heavyweight fleece hoodie + wide-leg joggers", "Script LOMMIE chest and leg hit", "Contrast piping seams", "Sold as a full set"],
  pants: ["Lightweight nylon shell", "Oversized outline LOMMIE down the leg", "Elastic waist, wide straight leg", "Relaxed fit — true to size"],
  tracksuit: ["Zip track jacket + matching wide-leg pants", "Embroidered LOMMIE badge", "Contrast piping, elastic cuffs and drawcord hem"],
  hoodie: ["Washed heavyweight fleece", "Script LOMMIE chest hit", "Cropped boxy fit"],
};

const PRODUCTS = [
  // faith tees always come first
  { id: "tee-walk-black", fill: true, cat: "tee", name: "Walk With You Tee",        colour: "Black", price: 45, imgs: ["images/tee-walk-black.jpg"], isNew: true },
  { id: "tee-walk-white", fill: true, cat: "tee", name: "Walk With You Tee",        colour: "White", price: 45, imgs: ["images/tee-walk-white.jpg"], isNew: true },
  { id: "tee-fear",       fill: true, cat: "tee", name: "Fear No Evil Tee",         colour: "White", price: 40, imgs: ["images/tee-fear-no-evil.jpg"] },
  { id: "tee-heaven",     fill: true, cat: "tee", name: "Heaven / Philippians Tee", colour: "White", price: 40, imgs: ["images/tee-heaven.jpg"] },
  // new drop
  { id: "knit-green", fill: true, cat: "knit", name: "Fuzzy Knit Sweater", colour: "Green", price: 85, was: 110, imgs: ["images/knit-green-script.jpg", "images/knit-green-star.jpg"], isNew: true },
  { id: "set-script-green", wide: true, cat: "set", name: "Script Zip Set",    colour: "Green",   price: 110, imgs: ["images/set-script-green.jpg"], isNew: true },
  { id: "set-script-black", wide: true, cat: "set", name: "Script Zip Set",    colour: "Black",   price: 110, imgs: ["images/set-script-black.jpg"], isNew: true },
  { id: "set-script-yellow", wide: true, cat: "set", name: "Script Zip Set",    colour: "Yellow",  price: 110, imgs: ["images/set-script-yellow.jpg"], isNew: true },
  { id: "set-script-mustard", wide: true, cat: "set", name: "Script Hoodie Set", colour: "Mustard", price: 105, imgs: ["images/set-script-mustard.jpg"], isNew: true },
  { id: "hoodie-star-red", wide: true, desc: ["Washed heavyweight fleece", "Distressed star mark on the chest", "Kangaroo pocket, double-layer hood", "Boxy fit with dropped shoulders"], cat: "hoodie", name: "Star Hoodie", colour: "Faded Red", price: 80, imgs: ["images/hoodie-star-red.jpg", "images/hoodie-star-red-back.jpg"], isNew: true },
  { id: "track-set-red",   wide: true, cat: "tracksuit", name: "Retro Track Set", colour: "Red",   price: 120, imgs: ["images/track-set-red.jpg"], isNew: true },
  { id: "track-set-black", wide: true, cat: "tracksuit", name: "Retro Track Set", colour: "Black", price: 120, imgs: ["images/track-set-black.jpg"], isNew: true },
  { id: "pants-purple", fill: true, cat: "pants", name: "Outline Logo Track Pants", colour: "Purple", price: 55, imgs: ["images/pants-purple.jpg"], isNew: true },
  { id: "pants-green",  fill: true, cat: "pants", name: "Outline Logo Track Pants", colour: "Green",  price: 55, imgs: ["images/pants-green.jpg"], isNew: true },
  { id: "pants-black",  fill: true, cat: "pants", name: "Outline Logo Track Pants", colour: "Black",  price: 55, imgs: ["images/pants-black.jpg"], isNew: true },
  { id: "pants-red",    fill: true, cat: "pants", name: "Outline Logo Track Pants", colour: "Red",    price: 55, imgs: ["images/pants-red.jpg"], isNew: true },
  { id: "zip-red-fade",   cat: "zip",  name: "Faded Cropped Zip Hoodie", colour: "Red",   price: 75, was: 95, imgs: ["images/zip-red-fade.jpg", "images/zip-red-fade-back.jpg"], isNew: true },
  { id: "zip-black-wash", cat: "zip",  name: "Washed Zip Hoodie",        colour: "Black", price: 75, was: 95, imgs: ["images/zip-black-wash.jpg"], isNew: true },
  { id: "zip-red",        cat: "zip",  name: "Washed Zip Hoodie",        colour: "Red",   price: 75, imgs: ["images/zip-red.jpg"], isNew: true },
  { id: "polo-black",     cat: "polo", name: "Long Sleeve Polo",         colour: "Black", price: 60, imgs: ["images/polo-black.jpg"], isNew: true },
  // drop 01
  { id: "set-black", fill: true,  cat: "set",       name: "Studded Zip Set",          colour: "Black",  price: 120, imgs: ["images/set-black.jpg"] },
  { id: "set-orange", fill: true, cat: "set",       name: "Studded Zip Set",          colour: "Orange", price: 120, imgs: ["images/set-orange.jpg"] },
  { id: "set-green", fill: true,  cat: "set",       name: "Washed Zip Set",           colour: "Lime",   price: 110, imgs: ["images/set-green.jpg"] },
  { id: "ts-white", fill: true,   cat: "tracksuit", name: "LOMMIE Apparel Tracksuit", colour: "White",  price: 95,  imgs: ["images/tracksuit-white.png"] },
  { id: "ts-red", fill: true,     cat: "tracksuit", name: "LOMMIE Apparel Tracksuit", colour: "Red",    price: 95,  imgs: ["images/tracksuit-red.png"] },
  { id: "ts-pink", fill: true,    cat: "tracksuit", name: "LOMMIE Apparel Tracksuit", colour: "Pink",   price: 95,  imgs: ["images/tracksuit-pink.png"] },
  { id: "ts-blue", fill: true,    cat: "tracksuit", name: "LOMMIE Apparel Tracksuit", colour: "Blue",   price: 95,  imgs: ["images/tracksuit-blue.png"] },
  { id: "hd-black", fill: true,   cat: "hoodie",    name: "Studded Zip Hoodie",       colour: "Black",  price: 75,  imgs: ["images/hoodie-black-studded.jpg"] },
  { id: "hd-orange", fill: true,  cat: "hoodie",    name: "Studded Zip Hoodie",       colour: "Orange", price: 75,  imgs: ["images/hoodie-orange-studded.jpg"] },
  { id: "hd-green", fill: true,   cat: "hoodie",    name: "Washed Zip Hoodie",        colour: "Lime",   price: 70,  imgs: ["images/hoodie-green.jpg"] },
];

const SIZES = ["S", "M", "L", "XL"];

const CATEGORIES = [
  ["all", "All"], ["tee", "Faith tees"], ["new", "New in"], ["knit", "Knitwear"], ["zip", "Zip hoodies"], ["polo", "Polos"],
  ["set", "Sets"], ["pants", "Pants"], ["tracksuit", "Tracksuits"], ["hoodie", "Hoodies"],
];

// full-width slideshow at the top of the home page
const SLIDES = [
  { img: "images/tee-walk-black.jpg",   pos: "50% 42%", title: "Walk With Faith", sub: "Faith tees — Walk With You", link: "#/shop?c=tee" },
  { img: "images/knit-green-star.jpg",  pos: "50% 38%", title: "Shop Here", sub: "The fuzzy knit — new in green", link: "#/p/knit-green" },
  { img: "images/set-script-green.jpg", pos: "50% 45%", title: "Script Sets", sub: "Zip hoodie + joggers, four colours", link: "#/shop?c=set" },
  { img: "images/zip-red.jpg",         pos: "30% 45%", title: "Washed Red", sub: "Zip hoodies, sun-faded by hand", link: "#/shop?c=zip" },
];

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
const card = (p, i = 0) => `
  <a class="card" href="#/p/${p.id}" data-reveal style="--d:${i % 4}" data-id="${p.id}">
    <div class="card-img${p.imgs[1] ? " has-alt" : ""}${p.fill ? " fill" : ""}${p.wide ? " wide" : ""}"${p.wide ? ` style="--bg:url(${absUrl(p.imgs[0])})"` : ""}>
      <img class="main" src="${p.imgs[0]}" alt="${fullName(p)}" loading="lazy">
      ${p.imgs[1] ? `<img class="alt" src="${p.imgs[1]}" alt="" loading="lazy">` : ""}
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
    ${SLIDES.map((s, i) => `
      <div class="slide${i === 0 ? " on" : ""}" data-i="${i}">
        <img src="${s.img}" alt="" style="object-position:${s.pos}" ${i ? 'loading="lazy"' : ""}>
      </div>`).join("")}
    <div class="hero-shade"></div>
    <div class="hero-copy">
      <h1 id="heroTitle"></h1>
      <p id="heroSub"></p>
      <a class="btn btn-ghost" id="heroBtn" href="#/shop" data-link>Our Products</a>
    </div>
    <div class="hero-dots" id="heroDots">
      ${SLIDES.map((_, i) => `<button aria-label="Slide ${i + 1}" data-go="${i}"><i></i></button>`).join("")}
    </div>
  </section>

  <section class="wrap block">
    <div class="block-head" data-reveal>
      <h2>Products</h2>
      <a class="link-line" href="#/shop" data-link>View all</a>
    </div>
    <div class="grid">${PRODUCTS.filter(p => p.cat === "tee" || p.isNew).slice(0, 12).map(card).join("")}</div>
  </section>

  <div class="marquee" aria-hidden="true"><div class="marquee-track" id="marquee">
    ${Array.from({ length: 2 }, () => `<div class="marquee-set">${Array.from({ length: 6 }, () => `<span>LOMMIE</span><span class="mark"></span><span class="ital">worn with faith</span><span class="mark"></span>`).join("")}</div>`).join("")}
  </div></div>

  <section class="wrap block">
    <div class="block-head" data-reveal><h2>Collections</h2></div>
    <div class="collections">
      ${[["tee", "Faith Tees", "images/tee-walk-white.jpg"], ["set", "Script Sets", "images/set-script-yellow.jpg"], ["pants", "Track Pants", "images/pants-purple.jpg"]]
        .map(([c, t, img], i) => `
        <a class="coll" href="#/shop?c=${c}" data-reveal style="--d:${i}">
          <img src="${img}" alt="" loading="lazy">
          <span class="coll-label">${t}<svg viewBox="0 0 24 24"><path d="M4 12h15M13 6l6 6-6 6"/></svg></span>
        </a>`).join("")}
    </div>
  </section>

  <section class="faith" id="faith">
    <div class="faith-img" data-reveal><img src="images/tee-walk-black.jpg" alt="Walk With You Tee in black, back print" loading="lazy"></div>
    <div class="faith-copy" data-reveal>
      <span class="eyebrow">The faith collection</span>
      <blockquote id="verse" data-text="Lord. I will fear no evil as I walk with you…">Lord. I will fear no evil as I walk with you…</blockquote>
      <p>Oversized heavy tees with full back prints. Scripture you can wear, made to start conversations.</p>
      <a class="btn btn-solid" href="#/shop?c=tee" data-link>Shop faith tees</a>
    </div>
  </section>

  <section class="wrap block">
    <div class="block-head" data-reveal>
      <h2>Drop 01</h2>
      <a class="link-line" href="#/shop" data-link>View all</a>
    </div>
    <div class="grid">${PRODUCTS.filter(p => !p.isNew && p.cat !== "tee").slice(0, 4).map(card).join("")}</div>
  </section>`;
}

function shopView(cat) {
  const list = cat === "all" ? PRODUCTS : cat === "new" ? PRODUCTS.filter(p => p.isNew) : PRODUCTS.filter(p => p.cat === cat);
  const label = (CATEGORIES.find(c => c[0] === cat) || CATEGORIES[0])[1];
  return `
  <section class="wrap block shop">
    <div class="block-head" data-reveal>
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
      <div class="gallery-main${p.fill ? " fill" : ""}${p.wide ? " wide" : ""}" id="galMain"${p.wide ? ` style="--bg:url(${absUrl(p.imgs[0])})"` : ""}>
        ${p.imgs.map((src, i) => `<img src="${src}" alt="${fullName(p)}${i ? " — back" : ""}" class="${i === 0 ? "on" : ""}" ${i === 0 ? 'style="view-transition-name:product-img"' : ""}>`).join("")}
        ${p.imgs.length > 1 ? `<span class="pill" id="galCount">1 / ${p.imgs.length}</span>
          <button class="gal-arrow prev" aria-label="Previous photo" data-gal="-1"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button>
          <button class="gal-arrow next" aria-label="Next photo" data-gal="1"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>` : ""}
      </div>
      ${p.imgs.length > 1 ? `<div class="thumbs">${p.imgs.map((src, i) => `<button class="${i === 0 ? "on" : ""}" data-thumb="${i}" aria-label="Photo ${i + 1}"><img src="${src}" alt=""></button>`).join("")}</div>` : ""}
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
    <div class="block-head" data-reveal><h2>You may also like</h2></div>
    <div class="grid">${more.map(card).join("")}</div>
  </section>`;
}

/* ---------- router ---------- */
let lastRoute = "";
function parse() {
  const h = location.hash.replace(/^#/, "") || "/";
  if (h.startsWith("/p/")) return { view: "product", id: h.slice(3) };
  if (h.startsWith("/shop")) return { view: "shop", cat: new URLSearchParams(h.split("?")[1] || "").get("c") || "all" };
  return { view: "home" };
}

function render() {
  const r = parse();
  const key = location.hash || "#/";
  if (!location.hash.startsWith("#/") && location.hash) return;   // in-page anchors (#contact etc.)
  stopHero();
  const p = r.view === "product" ? byId[r.id] : null;
  app.innerHTML = r.view === "product" && p ? productView(p) : r.view === "shop" ? shopView(r.cat) : homeView();
  document.title = p ? `${fullName(p)} – LOMMIE` : r.view === "shop" ? "Shop – LOMMIE" : "LOMMIE — Streetwear";
  $$("[data-link]", $("#nav")).forEach(a => {
    const href = a.getAttribute("href");
    a.classList.toggle("active", href === "#/" ? r.view === "home" : href === "#/shop" && r.view !== "home");
  });
  if (key !== lastRoute) scrollTo({ top: 0, behavior: "instant" });
  lastRoute = key;
  if (r.view === "home") startHero();
  if (p) bindProduct(p);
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

/* ---------- hero slideshow ---------- */
let heroTimer = 0, heroIdx = 0;
const SLIDE_MS = 6000;
function showSlide(i) {
  const hero = $("#hero"); if (!hero) return;
  heroIdx = (i + SLIDES.length) % SLIDES.length;
  const s = SLIDES[heroIdx];
  $$(".slide", hero).forEach(el => el.classList.toggle("on", +el.dataset.i === heroIdx));
  $$("#heroDots button").forEach((b, k) => { b.classList.toggle("on", k === heroIdx); b.classList.toggle("done", k < heroIdx); });
  const t = $("#heroTitle");
  t.innerHTML = s.title.split(" ").map(w => `<span class="w"><span>${[...w].map((ch, k) => `<i style="--c:${k}">${ch}</i>`).join("")}</span></span>`).join(" ");
  t.classList.remove("in"); void t.offsetWidth; t.classList.add("in");
  $("#heroSub").textContent = s.sub;
  $("#heroBtn").href = s.link;
  clearTimeout(heroTimer);
  if (!RM) heroTimer = setTimeout(() => showSlide(heroIdx + 1), SLIDE_MS);
}
function startHero() {
  root.style.setProperty("--slide-ms", SLIDE_MS + "ms");
  showSlide(0);
  $("#heroDots").onclick = e => { const b = e.target.closest("[data-go]"); if (b) showSlide(+b.dataset.go); };
  // swipe on phones
  let sx = null;
  const hero = $("#hero");
  hero.addEventListener("touchstart", e => { sx = e.touches[0].clientX; }, { passive: true });
  hero.addEventListener("touchend", e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) showSlide(heroIdx + (dx < 0 ? 1 : -1)); sx = null; });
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
      <img src="${p.imgs[0]}" alt="">
      <div><strong>${fullName(p)}</strong><span class="muted">Size ${l.size}</span>
        <div class="qty small-qty"><button data-cq="${i}" data-d="-1" aria-label="Decrease">−</button><span>${l.qty}</span><button data-cq="${i}" data-d="1" aria-label="Increase">+</button></div></div>
      <div class="line-end"><span>${money(p.price * l.qty)}</span><button class="link-line" data-rm="${i}">Remove</button></div>
    </div>`;
  }).join("") : `<div class="empty"><span class="mark"></span><p>Your cart is empty</p><a class="btn btn-solid" href="#/shop" data-link>Continue shopping</a></div>`;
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
$("#checkout").onclick = () => toast(cart.length ? "Checkout is coming soon — DM us to order" : "Your cart is empty");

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
    ? list.map((p, i) => `<a href="#/p/${p.id}" class="result" style="--d:${i}"><img src="${p.imgs[0]}" alt=""><span>${fullName(p)}</span><span data-price="${p.id}">${priceHTML(p)}</span></a>`).join("")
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
$("#emailForm").onsubmit = e => { e.preventDefault(); e.target.reset(); toast("You're on the list ✦"); };
$("#yr").textContent = new Date().getFullYear();

// announcement bar: messages slide up one after another
const ann = $$("#announce p");
let annI = 0;
ann[0].classList.add("on");
if (!RM) setInterval(() => { ann[annI].classList.replace("on", "out"); const prev = annI; setTimeout(() => ann[prev].classList.remove("out"), 700); annI = (annI + 1) % ann.length; ann[annI].classList.add("on"); }, 3500);

/* ---------- scroll reveals ---------- */
const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
}), { threshold: .12, rootMargin: "0px 0px -6% 0px" }) : null;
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

/* ---------- one animation loop: nav, star spin, marquee, hero parallax, cursor ---------- */
const nav = $("#nav"), navMark = $("#navMark"), cur = $("#cursor");
let lastY = scrollY, vel = 0, mPos = 0, spin = 0, mx = -100, my = -100, cx = -100, cy = -100;
if (FINE && !RM) {
  cur.hidden = false;
  addEventListener("pointermove", e => { mx = e.clientX; my = e.clientY; });
  document.addEventListener("pointerover", e => cur.classList.toggle("big", !!e.target.closest(".card-img, .coll, .gallery-main")));
}
function frame() {
  const y = scrollY, dy = y - lastY;
  lastY = y;
  vel += (dy - vel) * .1;
  nav.classList.toggle("scrolled", y > 10);
  if (Math.abs(dy) > 2) nav.classList.toggle("hide", dy > 0 && y > 300 && !menu.classList.contains("open"));
  // the star turns as you scroll
  spin += vel * .35;
  navMark.style.transform = `rotate(${spin.toFixed(1)}deg)`;
  const mq = $("#marquee");
  if (mq) {
    mPos -= .6 + Math.min(8, Math.abs(vel) * .25);
    const w = mq.firstElementChild.offsetWidth;
    if (-mPos >= w) mPos += w;
    mq.style.transform = `translate3d(${mPos}px,0,0)`;
  }
  const hero = $("#hero");
  if (hero && y < innerHeight) {
    hero.style.setProperty("--py", (y * .35).toFixed(1) + "px");
    hero.style.setProperty("--fade", Math.max(0, 1 - y / (innerHeight * .7)).toFixed(3));
  }
  if (!cur.hidden) { cx += (mx - cx) * .2; cy += (my - cy) * .2; cur.style.transform = `translate3d(${cx}px,${cy}px,0)`; }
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
