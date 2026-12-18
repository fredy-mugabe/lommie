/* ============================================================
   EDIT YOUR SHOP HERE — prices, currency, names and photos.
   ============================================================ */
const CURRENCY = "$";           // e.g. "RWF ", "£", "€"
const SIZES = ["XS", "S", "M", "L", "XL", "XXL"];

const PRODUCTS = [
  { id: "set-black",   cat: "set",    name: "Studded Zip Set — Black",   price: 120, img: "images/set-black.jpg",            tag: "Bestseller" },
  { id: "set-orange",  cat: "set",    name: "Studded Zip Set — Orange",  price: 120, img: "images/set-orange.jpg",           tag: "New" },
  { id: "set-green",   cat: "set",    name: "Washed Zip Set — Lime",     price: 110, img: "images/set-green.jpg",            tag: "New" },
  { id: "ts-white",    cat: "tracksuit", name: "LOMMIE Apparel Tracksuit — White", price: 95, img: "images/tracksuit-white.png", tag: "New" },
  { id: "ts-red",      cat: "tracksuit", name: "LOMMIE Apparel Tracksuit — Red",   price: 95, img: "images/tracksuit-red.png",   tag: "New" },
  { id: "ts-pink",     cat: "tracksuit", name: "LOMMIE Apparel Tracksuit — Pink",  price: 95, img: "images/tracksuit-pink.png",  tag: "New" },
  { id: "ts-blue",     cat: "tracksuit", name: "LOMMIE Apparel Tracksuit — Blue",  price: 95, img: "images/tracksuit-blue.png",  tag: "New" },
  { id: "hd-black",    cat: "hoodie", name: "Studded Zip Hoodie — Black", price: 75, img: "images/hoodie-black-studded.jpg" },
  { id: "hd-orange",   cat: "hoodie", name: "Studded Zip Hoodie — Orange", price: 75, img: "images/hoodie-orange-studded.jpg" },
  { id: "hd-green",    cat: "hoodie", name: "Washed Zip Hoodie — Lime",  price: 70,  img: "images/hoodie-green.jpg" },
  { id: "tee-fear",    cat: "tee",    name: "Fear No Evil Tee",          price: 40,  img: "images/tee-fear-no-evil.jpg",     tag: "Faith" },
  { id: "tee-heaven",  cat: "tee",    name: "Heaven / Philippians Tee",  price: 40,  img: "images/tee-heaven.jpg",           tag: "Faith" },
];

// Hero colourways: each recolours the band. bg = band colour, ink = text on it.
const HERO = [
  { name: "Black",  bg: "#141416", ink: "#ffffff", swatch: "#111", product: "set-black" },
  { name: "Orange", bg: "#ff6a13", ink: "#0a0a0b", swatch: "#ff6a13", product: "set-orange" },
  { name: "Lime",   bg: "#6fd11c", ink: "#0a0a0b", swatch: "#6fd11c", product: "set-green" },
  { name: "White",  bg: "#ecebe8", ink: "#0a0a0b", swatch: "#f4f4f4", product: "ts-white" },
  { name: "Red",    bg: "#c8101b", ink: "#ffffff", swatch: "#c8101b", product: "ts-red" },
  { name: "Pink",   bg: "#ff1f86", ink: "#0a0a0b", swatch: "#ff1f86", product: "ts-pink" },
  { name: "Blue",   bg: "#0a49e0", ink: "#ffffff", swatch: "#0a49e0", product: "ts-blue" },
];
// Words shown in the hero for each kind of product
const HERO_COPY = {
  set: { title: ["Studded", "Zip Set"], finish: "Vintage wash", photoBg: "#8e8e8e",
    lead: "Washed cropped zip hoodie with studded sleeves and a script LOMMIE chest hit, matched with wide-leg joggers. Built to be worn loud." },
  tracksuit: { title: ["Apparel", "Tracksuit"], finish: "Garment dyed", photoBg: "#d6d6d8",
    lead: "Washed zip-up hoodie with snap-flap pockets and a LOMMIE Apparel chest print, matched with relaxed joggers. One colour, head to toe." },
};
const COLOURWAYS = ["#111", "#f2f2f2", "#5ccf1e", "#c8101b", "#ff1f86", "#ff6a13", "#0a49e0"];
/* ============================================================ */

const $ = (s) => document.querySelector(s);
const money = (n) => CURRENCY + n.toLocaleString();
const byId = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));

// ticker
const words = ["LOMMIE", "Drop 01 out now", "Studded zip sets", "7 colourways", "Faith line"];
$("#ticker").innerHTML = Array(4).fill(words.map(w => `<span>${w} ✦</span>`).join("")).join("");

// hero
let heroIdx = 0, heroSize = null;
let firstHero = true;
function renderHero() {
  const h = HERO[heroIdx], p = byId[h.product];
  document.documentElement.style.setProperty("--band", h.bg);
  document.documentElement.style.setProperty("--band-ink", h.ink);
  const img = $("#heroImg");
  const swap = () => { img.src = p.img; img.alt = "LOMMIE " + p.name; img.style.opacity = 1; };
  if (firstHero) { firstHero = false; swap(); } else { img.style.opacity = 0; setTimeout(swap, 180); }
  $("#heroColour").textContent = h.name;
  $("#heroPrice").textContent = money(p.price);
  $("#heroCounter").textContent = `${String(heroIdx + 1).padStart(2, "0")} / ${String(HERO.length).padStart(2, "0")}`;
  const copy = HERO_COPY[p.cat] || HERO_COPY.set;
  $("#heroLead").textContent = copy.lead;
  $("#heroFinish").textContent = copy.finish;
  $(".hero-media").style.background = copy.photoBg;
  $("#heroTitle").classList.toggle("long", copy.title.some(t => t.length > 8));
  $("#heroTitle").innerHTML = copy.title.map((t, i) => `<span class="ln"><span style="--i:${i}">${t}</span></span>`).join("");
  animateTitle();
  $("#swatches").innerHTML = HERO.map((c, i) =>
    `<button class="swatch" style="background:${c.swatch}" aria-label="${c.name}" aria-pressed="${i === heroIdx}" data-i="${i}"></button>`).join("");
}
$("#swatches").addEventListener("click", e => {
  const b = e.target.closest(".swatch");
  if (!b || +b.dataset.i === heroIdx) return;
  heroIdx = +b.dataset.i;
  if (RM) return renderHero();
  // a slanted band of the new colour sweeps across; the page switches underneath it
  const wp = $("#wipe");
  wp.style.setProperty("--w", HERO[heroIdx].bg);
  wp.classList.remove("run"); void wp.offsetWidth; wp.classList.add("run");
  setTimeout(renderHero, 360);
});
$("#sizes").innerHTML = SIZES.map(s => `<button class="size" aria-pressed="false">${s}</button>`).join("");
$("#sizes").addEventListener("click", e => {
  const b = e.target.closest(".size"); if (!b) return;
  heroSize = b.textContent;
  document.querySelectorAll(".size").forEach(x => x.setAttribute("aria-pressed", x === b));
  $("#heroHint").textContent = "";
});
$("#heroAdd").addEventListener("click", () => {
  if (!heroSize) { $("#heroHint").textContent = "Pick a size first"; return; }
  addToBag(HERO[heroIdx].product, heroSize, $("#heroImg"));
});

// grid
let filter = "all";
function renderGrid() {
  $("#grid").innerHTML = PRODUCTS.filter(p => filter === "all" || p.cat === filter).map((p, i) => `
    <article class="card" data-reveal style="--d:${i % 4}">
      <div class="card-img">
        <img src="${p.img}" alt="${p.name}" loading="lazy" ${p.cat === "tee" ? 'style="object-position:top"' : ""}>
        ${p.tag ? `<span class="tag mono">${p.tag}</span>` : ""}
      </div>
      <div class="card-body">
        <h3>${p.name}</h3>
        <div class="card-meta">
          <span class="card-price">${money(p.price)}</span>
          <button class="add mono" data-id="${p.id}">+ Add</button>
        </div>
      </div>
    </article>`).join("");
  reveal();
}
function setFilter(f) {
  filter = f;
  document.querySelectorAll(".filter").forEach(b => b.setAttribute("aria-pressed", b.dataset.filter === f));
  renderGrid();
}
$("#filters").addEventListener("click", e => { const b = e.target.closest(".filter"); if (b) setFilter(b.dataset.filter); });
$("#grid").addEventListener("click", e => { const b = e.target.closest(".add"); if (b) addToBag(b.dataset.id, "M", b.closest(".card").querySelector("img")); });
document.querySelectorAll("[data-jump]").forEach(a => a.addEventListener("click", () => { setFilter(a.dataset.jump); nav.classList.remove("open"); }));

["#dots1", "#dots2"].forEach(s => $(s).innerHTML = COLOURWAYS.map(c => `<i style="background:${c}"></i>`).join(""));

// bag (saved in the browser so it survives a refresh)
let bag = [];
try { bag = JSON.parse(localStorage.getItem("lommie-bag") || "[]"); } catch (e) {}
function saveBag() { try { localStorage.setItem("lommie-bag", JSON.stringify(bag)); } catch (e) {} renderBag(); }
function addToBag(id, size, fromImg) {
  const line = bag.find(l => l.id === id && l.size === size);
  line ? line.qty++ : bag.push({ id, size, qty: 1 });
  saveBag();
  toast(`Added ${byId[id].name} (${size})`);
  flyToBag(fromImg);
}
function renderBag() {
  const count = bag.reduce((n, l) => n + l.qty, 0);
  $("#bagCount").textContent = count;
  $("#subtotal").textContent = money(bag.reduce((n, l) => n + l.qty * byId[l.id].price, 0));
  $("#bagItems").innerHTML = bag.length ? bag.map((l, i) => {
    const p = byId[l.id];
    return `<div class="bag-item">
      <img src="${p.img}" alt="">
      <div><h5>${p.name}</h5><span class="mono" style="color:var(--muted)">Size ${l.size}</span>
        <div class="qty"><button data-i="${i}" data-d="-1" aria-label="Less">−</button><span>${l.qty}</span><button data-i="${i}" data-d="1" aria-label="More">+</button></div>
      </div>
      <strong>${money(p.price * l.qty)}</strong>
    </div>`;
  }).join("") : `<p class="empty mono">Your bag is empty</p>`;
}
$("#bagItems").addEventListener("click", e => {
  const b = e.target.closest("button[data-i]"); if (!b) return;
  const l = bag[+b.dataset.i]; l.qty += +b.dataset.d;
  if (l.qty < 1) bag.splice(+b.dataset.i, 1);
  saveBag();
});
const openBag = (o) => document.body.classList.toggle("bag-open", o);
$("#bagBtn").onclick = () => openBag(true);
$("#closeBag").onclick = $("#scrim").onclick = () => openBag(false);
document.addEventListener("keydown", e => { if (e.key === "Escape") openBag(false); });
$("#checkout").onclick = () => toast(bag.length ? "Checkout isn't connected yet" : "Your bag is empty");

// misc
const nav = $("#nav");
$("#menuBtn").onclick = () => { const o = nav.classList.toggle("open"); $("#menuBtn").setAttribute("aria-expanded", o); };
$("#news").addEventListener("submit", e => { e.preventDefault(); e.target.reset(); toast("You're on the list"); });
$("#yr").textContent = new Date().getFullYear();
let tt; function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("show"), 2200); }

/* ================= MOTION ================= */
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const FINE = matchMedia("(hover: hover) and (pointer: fine)").matches;
const root = document.documentElement;
if (!RM) root.classList.add("motion");

// hero panel items come in one after another
[...document.querySelector(".hero-panel").children].forEach((c, i) => c.style.setProperty("--k", i));

function animateTitle() {
  const h = $("#heroTitle");
  h.classList.remove("go"); void h.offsetWidth; h.classList.add("go");
}

// scroll reveals
const io = !RM && "IntersectionObserver" in window
  ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }),
      { threshold: .12, rootMargin: "0px 0px -6% 0px" })
  : null;
function reveal() {
  document.querySelectorAll("[data-reveal]:not(.in)").forEach(el => io ? io.observe(el) : el.classList.add("in"));
}

// product flies into the bag, then the bag bumps
function flyToBag(img) {
  const bagB = $("#bagBtn");
  nav.classList.remove("hide");
  const bump = () => { bagB.classList.remove("bump"); void bagB.offsetWidth; bagB.classList.add("bump"); };
  if (RM || !img) return bump();
  const r = img.getBoundingClientRect(), t = bagB.getBoundingClientRect();
  const f = img.cloneNode();
  f.removeAttribute("id"); f.className = "fly"; f.alt = "";
  Object.assign(f.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px", opacity: 1 });
  document.body.append(f);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    f.style.transform = `translate(${t.left + t.width / 2 - r.left - r.width / 2}px, ${t.top + t.height / 2 - r.top - r.height / 2}px) scale(${36 / r.width}) rotate(-14deg)`;
    f.style.opacity = .3;
  }));
  setTimeout(() => { f.remove(); bump(); }, 850);
}

// moving brand bands
const BAND = ["LOMMIE", "Streetwear", "Faith", "Colour", "Drop 01"];
const tracks = [...document.querySelectorAll(".band-track")].map((el, n) => {
  el.innerHTML = Array(6).fill(BAND.map((w, i) => `<span class="${(i + n) % 2 ? "o" : ""}">${w}</span><span>✦</span>`).join("")).join("");
  return { el, x: 0, dir: n ? 1 : -1, half: 0 };
});
const measure = () => tracks.forEach(t => t.half = t.el.scrollWidth / 2);
measure(); addEventListener("resize", measure); document.fonts?.ready.then(measure);

// custom cursor
const cur = FINE && !RM ? $("#cursor") : null;
let mx = -100, my = -100, cx = -100, cy = -100;
if (cur) {
  cur.hidden = false;
  addEventListener("pointermove", e => { mx = e.clientX; my = e.clientY; });
  document.addEventListener("pointerover", e => {
    const zone = e.target.closest(".card-img, .hero-media, .colourways figure, .faith-imgs");
    const label = zone && !e.target.closest("button, a") ? (zone.classList.contains("hero-media") ? "Drop 01" : "Lommie") : "";
    cur.classList.toggle("big", !!label);
    cur.dataset.label = label;
  });
}

// one loop for everything that follows scroll or the mouse
const heroWord = $("#heroWord");
let lastY = scrollY, vel = 0;
function frame() {
  const y = scrollY, dy = y - lastY; lastY = y;
  vel += (Math.min(Math.abs(dy), 80) - vel) * .1;
  tracks.forEach(t => {
    if (!t.half) return;
    t.x += t.dir * (0.7 + vel * .45);
    if (t.x <= -t.half) t.x += t.half;
    if (t.x > 0) t.x -= t.half;
    t.el.style.transform = `translate3d(${t.x}px,0,0)`;
  });
  if (y < innerHeight * 1.5) heroWord.style.transform = `translate3d(${-y * .3}px,0,0)`;
  if (Math.abs(dy) > 3 && !nav.classList.contains("open") && !document.body.classList.contains("bag-open"))
    nav.classList.toggle("hide", dy > 0 && y > 400);
  if (cur) { cx += (mx - cx) * .18; cy += (my - cy) * .18; cur.style.transform = `translate3d(${cx}px,${cy}px,0)`; }
  requestAnimationFrame(frame);
}
if (!RM) requestAnimationFrame(frame);

// mouse-only extras: card tilt and magnetic buttons
if (FINE && !RM) {
  $("#grid").addEventListener("pointermove", e => {
    const box = e.target.closest(".card")?.querySelector(".card-img"); if (!box) return;
    const r = box.getBoundingClientRect();
    box.style.setProperty("--ry", ((e.clientX - r.left) / r.width - .5) * 16 + "deg");
    box.style.setProperty("--rx", -((e.clientY - r.top) / r.height - .5) * 16 + "deg");
  });
  $("#grid").addEventListener("pointerout", e => {
    const c = e.target.closest(".card");
    if (c && !c.contains(e.relatedTarget)) { const box = c.querySelector(".card-img"); box.style.removeProperty("--rx"); box.style.removeProperty("--ry"); }
  });
  document.querySelectorAll(".cta, .bag-btn, .btn-dark").forEach(b => {
    b.addEventListener("pointermove", e => {
      const r = b.getBoundingClientRect();
      b.style.translate = `${(e.clientX - r.left - r.width / 2) * .18}px ${(e.clientY - r.top - r.height / 2) * .35}px`;
    });
    b.addEventListener("pointerleave", () => b.style.translate = "");
  });
}

// text scramble on hover
const GLYPHS = "!<>-_/[]{}=+*^?#ΛΞ✦";
function scramble(el) {
  const txt = el.dataset.txt ||= el.textContent;
  let f = 0; clearInterval(el._t);
  el._t = setInterval(() => {
    el.textContent = [...txt].map((ch, i) => i < f / 2 || ch === " " ? ch : GLYPHS[Math.random() * GLYPHS.length | 0]).join("");
    if (++f > txt.length * 2) { clearInterval(el._t); el.textContent = txt; }
  }, 28);
}
if (!RM) document.querySelectorAll(".nav-links a, .filter, .foot li a").forEach(a => a.addEventListener("mouseenter", () => scramble(a)));

// intro: shown once per visit
const loader = $("#loader");
let seen = false;
try { seen = sessionStorage.getItem("lommie-intro") === "1"; sessionStorage.setItem("lommie-intro", "1"); } catch (e) {}
function start() { root.classList.add("ready"); reveal(); }
if (RM || seen) { loader.remove(); requestAnimationFrame(start); }
else setTimeout(() => { loader.classList.add("done"); setTimeout(start, 250); setTimeout(() => loader.remove(), 1000); }, 1500);

renderHero(); renderGrid(); renderBag();
