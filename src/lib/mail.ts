import nodemailer, { type Transporter } from "nodemailer";
import type { OtpPurpose } from "@/models/Otp";
import { BRAND } from "@/lib/brand";

const APP_NAME = BRAND.name;

let transporter: Transporter | null = null;

function getTransporter(): Transporter {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 587),
      secure: false, // port 587 upgrades to TLS by itself
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return transporter;
}

// Stops a user's name from being treated as HTML inside the email.
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function sendOtpEmail(
  to: string,
  name: string,
  code: string,
  purpose: OtpPurpose
) {
  const subject =
    purpose === "verify"
      ? `Verify your email for ${APP_NAME}`
      : `Reset your ${APP_NAME} password`;
  const intro =
    purpose === "verify"
      ? "Use this code to verify your email:"
      : "Use this code to reset your password:";

  await getTransporter().sendMail({
    from: process.env.MAIL_FROM,
    to,
    subject,
    text: `Hi ${name},\n\n${intro} ${code}\n\nIt expires in 10 minutes. If you didn't ask for this, you can ignore this email.`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:420px">
        <p>Hi ${escapeHtml(name)},</p>
        <p>${intro}</p>
        <p style="font-size:32px;font-weight:bold;letter-spacing:6px">${code}</p>
        <p>It expires in 10 minutes. If you didn't ask for this, you can ignore this email.</p>
      </div>`,
  });
}

export async function sendPasswordChangedEmail(to: string, name: string) {
  await getTransporter().sendMail({
    from: process.env.MAIL_FROM,
    to,
    subject: `Your ${APP_NAME} password was changed`,
    text: `Hi ${name},\n\nYour password was just changed and you were logged out everywhere. If this wasn't you, reset your password right away.`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:420px">
        <p>Hi ${escapeHtml(name)},</p>
        <p>Your password was just changed and you were logged out everywhere.</p>
        <p>If this wasn't you, reset your password right away.</p>
      </div>`,
  });
}