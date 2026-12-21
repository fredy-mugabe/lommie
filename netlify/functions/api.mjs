/* The shop's API on Netlify: every /api/... request runs server/app.js.
   Orders are kept in Netlify Blobs (built in, nothing to set up).
   Set these in Netlify → Site configuration → Environment variables:
     ADMIN_PASSWORD      password for the orders page (admin.html)
     GMAIL_USER          the Gmail address that sends the emails
     GMAIL_APP_PASSWORD  a Google app password for that address
     OWNER_EMAIL         where new orders go (defaults to Lommie80@gmail.com) */
import { getStore } from "@netlify/blobs";
import { createApp } from "../../server/app.js";
import { createMailer } from "../../server/mailer.js";

const mailer = createMailer(process.env);

export default async request => {
  const blobs = getStore({ name: "lommie", consistency: "strong" });
  const store = {
    get: key => blobs.get(key, { type: "json" }),
    set: (key, value) => blobs.setJSON(key, value),
    list: async prefix => (await blobs.list({ prefix })).blobs.map(b => b.key),
  };
  return createApp({ store, mailer, env: process.env })(request);
};

export const config = { path: "/api/*" };
