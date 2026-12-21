/* Sends email from the shop's Gmail account.
   Needs GMAIL_USER (the address) and GMAIL_APP_PASSWORD (a Google "app password", not the normal password). */
import nodemailer from "nodemailer";

export function createMailer(env, transportOptions) {
  const user = (env.GMAIL_USER || "").trim();
  const pass = (env.GMAIL_APP_PASSWORD || "").replace(/\s+/g, "");   // Google shows it in groups of four
  if (!transportOptions && !(user && pass)) return null;
  const transport = nodemailer.createTransport(transportOptions || {
    host: "smtp.gmail.com", port: 465, secure: true, auth: { user, pass },
    connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 10000,
  });
  return {
    send: ({ to, subject, html, text, replyTo }) =>
      transport.sendMail({ from: { name: "LOMMIE", address: user || "shop@localhost" }, to, replyTo, subject, html, text }),
  };
}
