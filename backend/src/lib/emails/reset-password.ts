import path from 'node:path';
import type { Mail } from '../mailer';

/** The logo, sent inside the email (no image hosting needed). In the image at /app/assets */
const LOGO = path.resolve(__dirname, '../../../assets/email/wordmark.png');

const NAVY = '#0B1F3D';
const LIME = '#B6E63E';
const BLUE = '#2E6FD6';
const PAGE = '#F1F4F9';
const MUTED = '#5B6B82';

type Locale = 'ar' | 'en';

/** Every word of the email, in each store language */
const COPY = {
  ar: {
    lang: 'ar',
    dir: 'rtl',
    align: 'right',
    font: 'Tahoma,Arial,sans-serif',
    subject: 'إعادة تعيين كلمة مرور GameArc',
    preview: (m: number) => `رابط إعادة تعيين كلمة مرور حسابك في GameArc، صالح لمدة ${m} دقيقة.`,
    title: 'إعادة تعيين كلمة المرور',
    hello: (n: string) => (n ? `مرحبًا ${n}،` : 'مرحبًا،'),
    intro: 'وصلنا طلب لإعادة تعيين كلمة مرور حسابك في GameArc. اضغط على الزر لاختيار كلمة مرور جديدة:',
    button: 'اختر كلمة مرور جديدة',
    expires: (m: number) => `الرابط صالح لمدة <strong>${m} دقيقة</strong> ويُستخدم مرة واحدة فقط.`,
    expiresText: (m: number) => `الرابط صالح لمدة ${m} دقيقة ويُستخدم مرة واحدة فقط.`,
    ignore: 'إذا لم تطلب ذلك، تجاهل هذه الرسالة؛ كلمة مرورك لن تتغير.',
    open: 'افتح هذا الرابط لاختيار كلمة مرور جديدة:',
    fallback: 'إذا لم يعمل الزر، انسخ هذا الرابط وافتحه في المتصفح:',
    footer: 'GameArc · شحن الألعاب وبطاقات الهدايا في مصر',
    warning: 'لا تشارك هذا الرابط مع أي أحد',
  },
  en: {
    lang: 'en',
    dir: 'ltr',
    align: 'left',
    font: 'Arial,Helvetica,sans-serif',
    subject: 'Reset your GameArc password',
    preview: (m: number) => `Your GameArc password reset link, valid for ${m} minutes.`,
    title: 'Reset your password',
    hello: (n: string) => (n ? `Hi ${n},` : 'Hi,'),
    intro:
      'We got a request to reset the password for your GameArc account. Use the button below to choose a new one:',
    button: 'Choose a new password',
    expires: (m: number) => `This link works for <strong>${m} minutes</strong> and only once.`,
    expiresText: (m: number) => `This link works for ${m} minutes and only once.`,
    ignore: "If you didn't ask for this, ignore this email; your password stays the same.",
    open: 'Open this link to choose a new password:',
    fallback: "If the button doesn't work, copy this link into your browser:",
    footer: 'GameArc · Game top-ups and gift cards in Egypt',
    warning: 'Never share this link with anyone',
  },
} as const;

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** The email with the link to choose a new password, in the language the customer uses the store in */
export function resetPasswordEmail({
  to,
  name,
  url,
  minutes,
  locale,
}: {
  to: string;
  name: string | null;
  url: string;
  minutes: number;
  locale: Locale;
}): Mail {
  const t = COPY[locale];
  const first = (name ?? '').trim().split(/\s+/)[0] || '';
  const link = escape(url);
  const p = (size: number, color: string, margin: string, body: string) =>
    `<p style="margin:${margin};font-size:${size}px;line-height:1.8;color:${color};">${body}</p>`;

  const html = `<!DOCTYPE html>
<html lang="${t.lang}" dir="${t.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<title>${t.title}</title>
</head>
<body style="margin:0;padding:0;background:${PAGE};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${t.preview(minutes)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${PAGE};">
  <tr><td align="center" style="padding:32px 16px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background:#FFFFFF;border-radius:16px;overflow:hidden;">
      <tr><td align="center" bgcolor="${NAVY}" style="background:${NAVY};padding:28px 24px;">
        <img src="cid:gamearc-logo" width="200" alt="GameArc" style="display:block;width:200px;max-width:100%;height:auto;border:0;">
      </td></tr>
      <tr><td style="height:4px;background:${LIME};font-size:0;line-height:0;">&nbsp;</td></tr>

      <tr><td dir="${t.dir}" style="padding:32px 32px 8px;font-family:${t.font};color:${NAVY};text-align:${t.align};">
        <h1 style="margin:0 0 16px;font-size:22px;">${t.title}</h1>
        ${p(15, NAVY, '0 0 12px', escape(t.hello(first)))}
        ${p(15, NAVY, '0', t.intro)}
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:28px auto;">
          <tr><td align="center" bgcolor="${LIME}" style="border-radius:10px;">
            <a href="${link}" target="_blank" style="display:inline-block;padding:14px 36px;font-family:${t.font};font-size:16px;font-weight:bold;color:${NAVY};text-decoration:none;border-radius:10px;">${t.button}</a>
          </td></tr>
        </table>
        ${p(13, MUTED, '0 0 8px', t.expires(minutes))}
        ${p(13, MUTED, '0', t.ignore)}
      </td></tr>

      <tr><td style="padding:24px 32px 0;"><div style="border-top:1px solid #E3E8F0;"></div></td></tr>
      <tr><td dir="${t.dir}" style="padding:20px 32px 32px;font-family:${t.font};text-align:${t.align};">
        ${p(12, MUTED, '0 0 6px', t.fallback)}
        <p dir="ltr" style="margin:0;font-size:12px;word-break:break-all;text-align:${t.align};"><a href="${link}" style="color:${BLUE};">${link}</a></p>
      </td></tr>

      <tr><td align="center" bgcolor="${NAVY}" style="background:${NAVY};padding:18px 24px;font-family:${t.font};font-size:12px;color:#AEB9CC;">${t.footer}</td></tr>
    </table>
    <p style="margin:16px 0 0;font-family:${t.font};font-size:11px;color:${MUTED};">${t.warning}</p>
  </td></tr>
</table>
</body>
</html>`;

  const text = [
    t.hello(first),
    '',
    t.intro.replace(/:$/, ''),
    t.open,
    url,
    '',
    t.expiresText(minutes),
    t.ignore,
  ].join('\n');

  return {
    to,
    subject: t.subject,
    text,
    html,
    attachments: [{ filename: 'gamearc.png', path: LOGO, cid: 'gamearc-logo' }],
  };
}
