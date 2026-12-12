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

/** text is always sent (plain mail apps, spam filters); html, when set, is what most apps show */
export type Mail = {
  to: string;
  subject: string;
  text: string;
  html?: string;
  /** Pictures inside the html, shown with <img src="cid:..."> */
  attachments?: { filename: string; path: string; cid: string }[];
  /** Carries a one-time code: never printed to the log, not even in development */
  secret?: boolean;
};

export async function sendMail({ to, subject, text, html, attachments, secret }: Mail) {
  if (!transporter) {
    // Development only: env.ts requires SMTP_HOST in production
    logger.warn(
      { to, subject, body: secret ? '[one-time code hidden]' : text },
      'SMTP not configured, email printed instead of sent',
    );
    return;
  }
  await transporter.sendMail({ from: env.EMAIL_FROM, to, subject, text, html, attachments });
}

/**
 * Send without making the request wait. This keeps responses fast and keeps response
 * time the same whether or not an account exists (prevents email enumeration).
 */
export function sendMailInBackground(mail: Mail) {
  sendMail(mail).catch((err) => logger.error({ err, to: mail.to }, 'Failed to send email'));
}
