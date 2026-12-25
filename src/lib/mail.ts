import "server-only";

import nodemailer from "nodemailer";

function readEnv(name: string) {
  return process.env[name]?.trim() || "";
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function isMailConfigured() {
  return Boolean(readEnv("SMTP_HOST") && readEnv("SMTP_USER") && readEnv("SMTP_PASS"));
}

type ContactMail = { to: string; name: string; email: string; subject: string; message: string };

export async function sendContactMail({ to, name, email, subject, message }: ContactMail) {
  const host = readEnv("SMTP_HOST");
  const port = Number(readEnv("SMTP_PORT")) || 587;
  const pass = readEnv("SMTP_PASS");

  const transport = nodemailer.createTransport({
    host,
    port,
    secure: port === 465 || ["1", "true", "yes", "on"].includes(readEnv("SMTP_SECURE").toLowerCase()),
    auth: {
      user: readEnv("SMTP_USER"),
      // Gmail shows app passwords in groups separated by spaces.
      pass: host.toLowerCase().includes("gmail") ? pass.replace(/\s+/g, "") : pass
    },
    connectionTimeout: 8_000,
    socketTimeout: 10_000
  });

  await transport.sendMail({
    from: readEnv("SMTP_FROM") || readEnv("SMTP_USER"),
    to,
    replyTo: { name, address: email },
    subject: `[Playfolio Contact] ${subject}`,
    text: `New message from your Playfolio portfolio.\n\nFrom: ${name} <${email}>\n\n${message}`,
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.5; color: #111;">
        <h2 style="margin-bottom: 8px;">New message from your Playfolio portfolio</h2>
        <p style="margin: 0;"><strong>From:</strong> ${escapeHtml(name)} (${escapeHtml(email)})</p>
        <p style="margin: 12px 0 4px;"><strong>Subject:</strong> ${escapeHtml(subject)}</p>
        <p style="margin: 0; white-space: pre-wrap;">${escapeHtml(message)}</p>
      </div>
    `
  });
}
