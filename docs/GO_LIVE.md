# Putting LOMMIE online

The shop now has a real backend:

- **Orders are saved on the server** with an order number like `LOM-6Y8HJT`. Prices always come from `src/catalog.js`, so nobody can change a price in their browser.
- **When a customer clicks "I've sent the payment"**, two emails go out from the shop's Gmail:
  - one to **Lommie80@gmail.com** with the items, sizes, total, address and phone;
  - one to the **customer** confirming the order.
- **The orders page** (`/admin.html`, password protected) lists every order. Its buttons:
  - **Payment received** emails the customer "payment received";
  - **Mark shipped** emails "your order is on its way", with an optional tracking number;
  - **Cancel** and **Reopen** change the status without emailing anyone.
- **The footer email list** saves addresses. The orders page can copy them all.

Customers choose Cash App or Zelle; the email and the orders page say which one to check. The site cannot see either account, so always check that the money arrived before you click **Payment received**.

## 1. Make a Gmail app password (about 3 minutes)

Google only lets websites send email with an *app password*, never the normal password.

1. Sign in to Lommie80@gmail.com and open <https://myaccount.google.com/security>.
2. Turn on **2-Step Verification** if it is off.
3. Open <https://myaccount.google.com/apppasswords>, type the name `LOMMIE shop` and click **Create**.
4. Copy the 16-letter password Google shows. Keep it private: anyone who has it can send email as you.

## 2. Set up the Vercel project

The site is on Vercel: <https://lommie-sage.vercel.app>. In <https://vercel.com>, open the **lommie** project.

1. **Make `design-v5` the live branch.** In **Settings**, find **Production Branch** (under Environments → Production, or Git) and set it to `design-v5`. Every push then updates the live site.
2. **Add a place to keep orders.** Open **Storage**, choose **Upstash → Redis**, pick the free plan and connect it to the **lommie** project. Vercel adds its address and token by itself.
3. **Add your passwords.** In **Settings → Environment Variables**, add these for **Production**:

| Name | Value |
| --- | --- |
| `ADMIN_PASSWORD` | a long password you make up, for the orders page (at least 10 characters) |
| `GMAIL_USER` | `Lommie80@gmail.com` |
| `GMAIL_APP_PASSWORD` | the app password from step 1 |
| `OWNER_EMAIL` | `Lommie80@gmail.com` (where new orders are sent) |

4. **Publish it.** Do this last, because new settings only apply to new deployments: **Deployments →** newest one **→ ⋯ → Promote to Production**. If it is already in production, choose **Redeploy** instead.

## 3. Check that it works

1. Open <https://lommie-sage.vercel.app/api/health>. It should show `"storage":true,"email":true,"admin":true`. If one says `false`, that setting is missing: add it and redeploy.
2. Place a test order on the site with your own email, and click **I've sent the payment** without paying.
3. You should get two emails: the new-order email at Lommie80@gmail.com and the confirmation at your address. Check spam too.
4. Open <https://lommie-sage.vercel.app/admin.html>, log in, and **Cancel** the test order.

## Working on your computer

`npm run dev` runs the same backend:

- **Orders** are saved in the `.data` folder.
- **The orders page** is at <http://localhost:5173/admin.html>. Its password is in the `.env` file.
- **Emails** are saved as files in `.data/outbox` (open them in a browser) instead of being sent. To send real emails while developing, put `GMAIL_USER` and `GMAIL_APP_PASSWORD` in `.env`.

`.env` and `.data` are never uploaded to GitHub. `npm test` runs the backend's automatic tests.

## Good to know

- **Cash App and Zelle** work for customers in the US. Buyers abroad need another way to pay.
- **Gmail can send about 500 emails a day**, plenty for a small shop.
- **To change a price or add a product**, edit `src/catalog.js`. The shop and the server both use it.
