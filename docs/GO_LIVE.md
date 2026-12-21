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

The site cannot see Cash App, so always check that the money arrived before you click **Payment received**.

## 1. Make a Gmail app password (about 3 minutes)

Google only lets websites send email with an *app password*, never the normal password.

1. Sign in to Lommie80@gmail.com and open <https://myaccount.google.com/security>.
2. Turn on **2-Step Verification** if it is off.
3. Open <https://myaccount.google.com/apppasswords>, type the name `LOMMIE shop` and click **Create**.
4. Copy the 16-letter password Google shows. Keep it private: anyone who has it can send email as you.

## 2. Put the site on Netlify (free)

1. Create an account at <https://app.netlify.com> and sign in with GitHub.
2. Click **Add new project → Import an existing project → GitHub**, then choose `fredy-mugabe/lommie`.
3. Set **Branch to deploy** to `design-v5`, the branch with the current design. Netlify reads everything else from `netlify.toml`.
4. Before the first deploy, open **Site configuration → Environment variables** and add:

| Name | Value |
| --- | --- |
| `ADMIN_PASSWORD` | a long password you make up, for the orders page (at least 10 characters) |
| `GMAIL_USER` | `Lommie80@gmail.com` |
| `GMAIL_APP_PASSWORD` | the app password from step 1 |
| `OWNER_EMAIL` | `Lommie80@gmail.com` (where new orders are sent) |

5. Click **Deploy**. Netlify gives the site an address like `https://lommie.netlify.app`. You can rename it, or connect your own domain later.

Orders are stored in **Netlify Blobs**, which is built in, so there is no database to set up.

## 3. Check that it works

1. Open `https://YOUR-SITE.netlify.app/api/health`. It should show `"email":true,"admin":true`. If either says `false`, check the environment variables, then redeploy (**Deploys → Trigger deploy**).
2. Place a test order on the site with your own email, and click **I've sent the payment** without paying.
3. You should get two emails: the new-order email at Lommie80@gmail.com and the confirmation at your address.
4. Open `https://YOUR-SITE.netlify.app/admin.html`, log in, and **Cancel** the test order.

Every push to `design-v5` updates the live site automatically.

## Working on your computer

`npm run dev` runs the same backend:

- **Orders** are saved in the `.data` folder.
- **The orders page** is at <http://localhost:5173/admin.html>. Its password is in the `.env` file.
- **Emails** are saved as files in `.data/outbox` (open them in a browser) instead of being sent. To send real emails while developing, put `GMAIL_USER` and `GMAIL_APP_PASSWORD` in `.env`.

`.env` and `.data` are never uploaded to GitHub. `npm test` runs the backend's automatic tests.

## Good to know

- **Cash App** works for customers in the US. Buyers abroad need another way to pay.
- **Gmail can send about 500 emails a day**, plenty for a small shop.
- **To change a price or add a product**, edit `src/catalog.js`. The shop and the server both use it.
