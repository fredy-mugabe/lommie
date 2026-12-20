# LOMMIE — Backend plan

**Short answer: yes, we can build it.** I can write all of the code in this project. You need to do the parts that require you: creating accounts, signing up with a payment provider, and giving business details.

---

## 1. What the site does today (all in the browser)

| Feature | How it works now | Problem |
|---|---|---|
| Products | Written by hand in `PRODUCTS` at the top of `src/main.js` | You need code changes to add a product or change a price |
| Stock / sizes | None; every size is always available | You could sell something you don't have |
| Cart | Saved in the visitor's browser (`localStorage`) | Fine, this can stay |
| Checkout | Shows "DM us to order" | No real orders and no payments |
| Email signup | Clears the form and says thanks | The email isn't saved anywhere |
| Currency | Fixed rate (1,450 RWF per $) in the code | Has to be updated by hand |

The **backend** is the part that runs on a server instead of in the visitor's browser. It holds the truth: products, stock, orders and payments.

---

## 2. What the backend needs to do

1. **Products and stock**: store products, photos, prices and stock per size. The shop reads them from the database.
2. **Orders**: when someone checks out, save who they are, what they bought, the delivery address and the total.
3. **Payments**:
   - MTN MoMo and Airtel Money (the most important in Rwanda), plus cards.
   - An order is marked **paid** only after the payment provider confirms it.
4. **Admin page** (only for you):
   - Log in.
   - Add or edit products and upload photos.
   - Change stock.
   - See orders and mark them *shipped* or *delivered*.
5. **Notifications**: send an order confirmation email to the customer and an alert to you (email or WhatsApp).
6. **Email list**: save newsletter signups.
7. *(Later)* discount codes, delivery zones and prices, customer accounts, order tracking.

---

## 3. Recommended setup

```
Visitor's browser  ──►  The LOMMIE site (what we built, hosted on Vercel or Netlify)
                          │
                          ├─► Supabase (database + photo storage + admin login)
                          │      products, stock, orders, email list
                          │
                          └─► Small server functions (on Vercel/Netlify)
                                 ├─ create order + start payment ─► Flutterwave
                                 └─ payment webhook ◄────────────── Flutterwave confirms "paid"
                                        └─ mark order paid, reduce stock, send emails
```

| Piece | Choice | Why |
|---|---|---|
| Database, photos, login | **Supabase** | Free to start, gives a real database (Postgres), photo storage and admin login in one place |
| Server code | **Vercel or Netlify functions** | Same place that hosts the site, free tier, no server to look after |
| Payments | **Flutterwave** | Takes RWF from MTN MoMo and Airtel Money, plus cards. Licensed by the National Bank of Rwanda (2023) |
| Payments, alternative | MTN MoMo API directly | Cheaper per sale perhaps, but MTN only, and its own go-live (KYC) process |
| Emails | **Resend** (or Brevo) | Simple, with a free tier |

**Why not Stripe?** Stripe doesn't take on businesses based in Rwanda, and it doesn't do MoMo. Shopify is possible, but you'd lose this custom design and MoMo support is limited.

---

## 4. Data (database tables)

- **products**: id, name, colour, category, price, old price (for "Sale"), description, photos, is_new, visible, sort order (faith tees first)
- **stock**: product, size (S/M/L/XL), quantity left
- **orders**: order number, customer name, phone, email, delivery address, delivery fee, total, currency, status (`pending` → `paid` → `shipped` → `delivered`, or `cancelled`), payment reference, date
- **order_items**: order, product, size, quantity, price at the time of purchase
- **subscribers**: email, date
- *(later)* **discounts**: code, % or amount, expiry

---

## 5. How checkout will work

1. The customer fills the cart (as now) and clicks **Checkout**.
2. A checkout form asks for name, phone, email, delivery address, and how they want to pay (MoMo, Airtel Money or card).
3. The browser sends the cart to our server function. The server:
   - **looks up the real prices itself** (it never trusts prices sent from the browser),
   - checks there's enough stock,
   - saves the order as `pending`,
   - asks Flutterwave to start the payment.
4. The customer approves the payment on their phone, or enters their card.
5. Flutterwave calls our **webhook**. The server checks the message really came from Flutterwave, then:
   - marks the order `paid`,
   - reduces the stock,
   - emails the customer and alerts you.
6. The customer sees an **"Order confirmed — #LOM-1042"** page.

---

## 6. Security basics (built in from the start)

- Prices and totals are always recalculated on the server.
- Webhooks are verified with Flutterwave's secret hash, and the payment is re-checked with Flutterwave before an order is marked paid.
- Secret keys live only in server settings (environment variables), never in the site's code or in git.
- Database rules let visitors **read** products only. Only your admin login can change anything.
- We store no card numbers; Flutterwave handles all card details.

---

## 7. Build order

| Phase | What you get | Rough effort |
|---|---|---|
| **1. Real catalogue** | Products and stock come from Supabase; sold-out sizes are greyed out; email list saved | 1–2 sessions |
| **2. Orders without payment** | Checkout form saves real orders; you get an alert and confirm payment by MoMo yourself | 1 session |
| **3. Online payments** | Flutterwave MoMo, Airtel and card; automatic "paid" status, stock and emails | 1–2 sessions, plus Flutterwave approval time |
| **4. Admin page** | Add products, upload photos, change stock, manage orders, all without code | 2 sessions |
| **5. Extras** | Discount codes, delivery zones, order tracking page, live exchange rate | As needed |

Phase 2 is a good early launch: you can take real orders right away while Flutterwave reviews your business.

---

## 8. What I need from you

- [ ] **Decisions**
  - [ ] Real prices, and whether you price in RWF, USD or both.
  - [ ] Delivery: Kigali only or nationwide or international? What delivery fees?
  - [ ] How to alert you about orders: email, WhatsApp or both?
- [ ] **Accounts** (you create them; I can't create accounts for you)
  - [ ] Supabase (free)
  - [ ] Vercel or Netlify (free), plus GitHub if you want automatic deploys
  - [ ] Flutterwave business account. Live payments need business verification (business registration/RDB documents, ID, bank or MoMo account for payouts). Test mode works straight away, so we can build before approval.
  - [ ] A domain name, e.g. lommie.rw or lommie.shop (optional but recommended)
- [ ] Your real stock count per product and size.

## 9. Running costs (to start)

- **Supabase, Vercel/Netlify and Resend:** all have free tiers that cover a new shop.
- **Flutterwave:** charges a fee per transaction. Check their current Rwanda pricing, since it changes.
- **Domain:** roughly $10–40 a year, depending on the ending.
