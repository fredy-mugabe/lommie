/* The emails the shop sends. Everything the customer typed is escaped before it goes into the HTML. */
import { payBy } from "../src/catalog.js";

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const money = c => "$" + (c / 100).toFixed(2);
const first = name => String(name).split(" ")[0];
const address = s => [s.address, `${s.city}, ${s.state} ${s.zip}`, s.country];

function layout(title, body) {
  return `<!doctype html><html><body style="margin:0;background:#f4f4f4;font-family:Arial,Helvetica,sans-serif;color:#111">
<div style="max-width:560px;margin:0 auto;padding:24px 16px">
<div style="background:#0b0b0c;color:#fff;padding:18px 24px;border-radius:12px 12px 0 0;font-weight:bold;letter-spacing:3px">LOMMIE</div>
<div style="background:#fff;padding:24px;border-radius:0 0 12px 12px;line-height:1.5">
<h1 style="font-size:20px;margin:0 0 12px">${esc(title)}</h1>
${body}
</div></div></body></html>`;
}

const itemsTable = o => `<table style="width:100%;border-collapse:collapse;margin:16px 0;font-size:14px">
${o.items.map(l => `<tr><td style="padding:8px 0;border-bottom:1px solid #eee">${l.qty} × ${esc(l.name)}<br><span style="color:#777">Size ${esc(l.size)}</span></td><td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right;white-space:nowrap">${money(l.price * l.qty)}</td></tr>`).join("")}
<tr><td style="padding:8px 0;color:#777">Shipping</td><td style="padding:8px 0;text-align:right;color:#777">${o.shipping ? money(o.shipping) : "Included"}</td></tr>
<tr><td style="padding:8px 0;font-weight:bold">Total</td><td style="padding:8px 0;text-align:right;font-weight:bold">${money(o.total)}</td></tr>
</table>`;
const itemsText = o => [...o.items.map(l => `${l.qty} x ${l.name}, size ${l.size} — ${money(l.price * l.qty)}`), `Shipping: ${o.shipping ? money(o.shipping) : "included"}`, `Total: ${money(o.total)}`].join("\n");
const addressHtml = s => `<p style="margin:0">${[s.name, ...address(s)].map(esc).join("<br>")}</p>`;
const addressText = s => [s.name, ...address(s)].join("\n");

// sent when the customer clicks "I've sent the payment"
export function orderEmails(o, { ownerEmail, adminUrl }) {
  const pay = payBy(o.method);
  const c = o.contact, s = o.ship;
  const owner = {
    to: ownerEmail,
    replyTo: { name: s.name, address: c.email },
    subject: `New order ${o.no} · ${money(o.total)} · check ${pay.app}`,
    html: layout(`New order ${o.no}`, `
<p style="background:#fff6d6;border:1px solid #f1d77a;padding:12px;border-radius:8px;margin:0 0 8px">
<strong>${esc(s.name)} says they sent ${money(o.total)} to ${esc(pay.to)}.</strong><br>
Check ${pay.app} for this payment (the note should say ${o.no}) before you ship.</p>
${itemsTable(o)}
<h2 style="font-size:15px;margin:16px 0 6px">Ship to</h2>${addressHtml(s)}
<h2 style="font-size:15px;margin:16px 0 6px">Customer</h2>
<p style="margin:0">${esc(c.email)}${c.phone ? "<br>" + esc(c.phone) : ""}</p>
<p style="margin:20px 0 0"><a href="${esc(adminUrl)}" style="background:#0b0b0c;color:#fff;padding:10px 16px;border-radius:999px;text-decoration:none">Open orders</a></p>
<p style="color:#777;font-size:13px;margin:16px 0 0">Reply to this email to write to the customer.</p>`),
    text: `New order ${o.no}\n\n${s.name} says they sent ${money(o.total)} to ${pay.to}. Check ${pay.app} for this payment (the note should say ${o.no}) before you ship.\n\n${itemsText(o)}\n\nShip to:\n${addressText(s)}\n\nCustomer: ${c.email}${c.phone ? ", " + c.phone : ""}\n\nOrders: ${adminUrl}`,
  };
  const customer = {
    to: c.email,
    replyTo: ownerEmail,
    subject: `We got your LOMMIE order ${o.no}`,
    html: layout(`Thank you, ${first(s.name)}`, `
<p style="margin:0">We got your order <strong>${o.no}</strong>. We'll confirm it as soon as we see your ${money(o.total)} ${pay.app} payment to ${esc(pay.to)}.</p>
${itemsTable(o)}
<h2 style="font-size:15px;margin:16px 0 6px">Shipping to</h2>${addressHtml(s)}
<p style="color:#777;font-size:13px;margin:20px 0 0">Questions? Just reply to this email.</p>`),
    text: `Thank you, ${first(s.name)}\n\nWe got your order ${o.no}. We'll confirm it as soon as we see your ${money(o.total)} ${pay.app} payment to ${pay.to}.\n\n${itemsText(o)}\n\nShipping to:\n${addressText(s)}\n\nQuestions? Just reply to this email.`,
  };
  return { owner, customer };
}

// sent to the customer when the owner marks the order paid or shipped
export function statusEmail(o, { ownerEmail }) {
  const s = o.ship;
  const base = { to: o.contact.email, replyTo: ownerEmail };
  if (o.status === "paid") return {
    ...base,
    subject: `Payment received for LOMMIE order ${o.no}`,
    html: layout(`Payment received`, `<p style="margin:0">Hi ${esc(first(s.name))}, we received your ${money(o.total)} payment for order <strong>${o.no}</strong>. We're getting it ready and will email you when it ships.</p>${itemsTable(o)}`),
    text: `Hi ${first(s.name)}, we received your ${money(o.total)} payment for order ${o.no}. We're getting it ready and will email you when it ships.\n\n${itemsText(o)}`,
  };
  if (o.status === "shipped") return {
    ...base,
    subject: `Your LOMMIE order ${o.no} is on its way`,
    html: layout(`Your order is on its way`, `<p style="margin:0">Hi ${esc(first(s.name))}, order <strong>${o.no}</strong> has shipped.</p>
${o.tracking ? `<p style="margin:12px 0 0">Tracking: <strong>${esc(o.tracking)}</strong></p>` : ""}
<h2 style="font-size:15px;margin:16px 0 6px">Shipping to</h2>${addressHtml(s)}${itemsTable(o)}`),
    text: `Hi ${first(s.name)}, order ${o.no} has shipped.${o.tracking ? `\nTracking: ${o.tracking}` : ""}\n\nShipping to:\n${addressText(s)}\n\n${itemsText(o)}`,
  };
  return null;
}
