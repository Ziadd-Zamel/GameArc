import path from 'node:path';
import type { Mail } from '../mailer';

const LOGO = path.resolve(__dirname, '../../../assets/email/wordmark.png');
const NAVY = '#0B1F3D';
const LIME = '#B6E63E';
const PAGE = '#F1F4F9';
const MUTED = '#5B6B82';

type Locale = 'ar' | 'en';
type Purpose = 'verify' | 'recover';

const COPY = {
  ar: {
    lang: 'ar',
    dir: 'rtl',
    align: 'right',
    font: 'Tahoma,Arial,sans-serif',
    subject: { verify: 'رمز تأكيد بريدك في GameArc', recover: 'رمز استعادة حسابك في GameArc' },
    intro: {
      verify: 'استخدم هذا الرمز لتأكيد بريدك الإلكتروني في GameArc:',
      recover: 'استخدم هذا الرمز لاستعادة حسابك في GameArc واختيار كلمة مرور جديدة:',
    },
    expires: (m: number) => `الرمز صالح لمدة ${m} دقائق ويُستخدم مرة واحدة فقط.`,
    ignore: 'إذا لم تطلب ذلك، تجاهل هذه الرسالة.',
    warning: 'لا تشارك هذا الرمز مع أي أحد، ولن نطلبه منك أبدًا.',
  },
  en: {
    lang: 'en',
    dir: 'ltr',
    align: 'left',
    font: 'Arial,Helvetica,sans-serif',
    subject: { verify: 'Your GameArc email code', recover: 'Your GameArc account recovery code' },
    intro: {
      verify: 'Use this code to confirm your email address on GameArc:',
      recover: 'Use this code to recover your GameArc account and choose a new password:',
    },
    expires: (m: number) => `The code works for ${m} minutes and only once.`,
    ignore: "If you didn't ask for this, ignore this email.",
    warning: 'Never share this code with anyone. We will never ask you for it.',
  },
} as const;

/** A 6-digit code by email. The page uses only constants and the server-made code, never request text */
export function emailCodeEmail({
  to,
  code,
  minutes,
  purpose,
  locale,
}: {
  to: string;
  code: string;
  minutes: number;
  purpose: Purpose;
  locale: Locale;
}): Mail {
  const t = COPY[locale];
  const html = `<!DOCTYPE html>
<html lang="${t.lang}" dir="${t.dir}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${t.subject[purpose]}</title></head>
<body style="margin:0;padding:0;background:${PAGE};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${PAGE};">
  <tr><td align="center" style="padding:32px 16px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background:#FFFFFF;border-radius:16px;overflow:hidden;">
      <tr><td align="center" bgcolor="${NAVY}" style="background:${NAVY};padding:28px 24px;">
        <img src="cid:gamearc-logo" width="200" alt="GameArc" style="display:block;width:200px;max-width:100%;height:auto;border:0;">
      </td></tr>
      <tr><td style="height:4px;background:${LIME};font-size:0;line-height:0;">&nbsp;</td></tr>
      <tr><td dir="${t.dir}" style="padding:32px;font-family:${t.font};color:${NAVY};text-align:${t.align};">
        <p style="margin:0 0 20px;font-size:15px;line-height:1.8;">${t.intro[purpose]}</p>
        <p dir="ltr" style="margin:0 0 20px;font-size:32px;font-weight:bold;letter-spacing:8px;text-align:center;">${code}</p>
        <p style="margin:0 0 8px;font-size:13px;color:${MUTED};">${t.expires(minutes)}</p>
        <p style="margin:0;font-size:13px;color:${MUTED};">${t.ignore}</p>
      </td></tr>
    </table>
    <p style="margin:16px 0 0;font-family:${t.font};font-size:11px;color:${MUTED};">${t.warning}</p>
  </td></tr>
</table>
</body>
</html>`;
  const text = [t.intro[purpose], '', code, '', t.expires(minutes), t.ignore, t.warning].join('\n');
  return {
    to,
    subject: t.subject[purpose],
    text,
    html,
    attachments: [{ filename: 'gamearc.png', path: LOGO, cid: 'gamearc-logo' }],
  };
}
