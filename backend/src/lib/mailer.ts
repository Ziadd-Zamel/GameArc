import nodemailer from 'nodemailer';
import { env } from '../config/env';
import { logger } from './logger';

const transporter = env.SMTP_HOST
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      requireTLS: env.SMTP_PORT !== 465,
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASSWORD } : undefined,
      pool: true, // reuse SMTP connections
    })
  : null;

type Mail = { to: string; subject: string; text: string };

export async function sendMail({ to, subject, text }: Mail) {
  if (!transporter) {
    // Development only: env.ts requires SMTP_HOST in production
    logger.warn({ to, subject, body: text }, 'SMTP not configured, email printed instead of sent');
    return;
  }
  await transporter.sendMail({ from: env.EMAIL_FROM, to, subject, text });
}

/**
 * Send without making the request wait. This keeps responses fast and keeps response
 * time the same whether or not an account exists (prevents email enumeration).
 */
export function sendMailInBackground(mail: Mail) {
  sendMail(mail).catch((err) => logger.error({ err, to: mail.to }, 'Failed to send email'));
}
