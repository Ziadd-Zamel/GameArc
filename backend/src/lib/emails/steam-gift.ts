import path from 'node:path';
import type { OrderWait } from '@prisma/client';
import type { Mail } from '../mailer';

const LOGO = path.resolve(__dirname, '../../../assets/email/wordmark.png');
const NAVY = '#0B1F3D';
const LIME = '#B6E63E';
const PAGE = '#F1F4F9';
const MUTED = '#5B6B82';
const FONT = 'Tahoma,Arial,sans-serif';

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const COPY = {
  ACCEPT_GIFT: {
    subject: (n: number) => `هديتك وصلت على Steam | طلب #${n}`,
    ar: (game: string) =>
      `أرسلنا لك لعبة ${game} هدية على Steam. افتح Steam واقبل طلب الصداقة ثم اقبل الهدية.`,
    en: (game: string) =>
      `We sent you ${game} as a Steam gift. Open Steam, accept the friend request, then the gift.`,
    button: 'افتح طلبك',
  },
  NEW_INVITE: {
    subject: (n: number) => `نحتاج رابط Steam أو دولة حسابك | طلب #${n}`,
    ar: (game: string) =>
      `لم نستطع إرسال ${game}: رابط الدعوة لا يعمل أو دولة حساب Steam مختلفة. أموالك محفوظة: افتح طلبك وراجع الدولة وأرسل رابطًا جديدًا.`,
    en: (game: string) =>
      `We could not send ${game}: the invite link did not work, or your Steam account is in another country. Your payment is safe: open your order, check the country and send a new link.`,
    button: 'صحّح بيانات حسابك',
  },
} as const satisfies Record<OrderWait, unknown>;

/** Steam gifts only: the order can't go on until its customer does something. Arabic, then English */
export function steamGiftEmail({
  to,
  waitingFor,
  orderNumber,
  game,
  orderUrl,
}: {
  to: string;
  waitingFor: OrderWait;
  orderNumber: number;
  game: string;
  orderUrl: string;
}): Mail {
  const t = COPY[waitingFor];
  const subject = t.subject(orderNumber);
  const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${subject}</title></head>
<body style="margin:0;padding:0;background:${PAGE};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${PAGE};">
  <tr><td align="center" style="padding:32px 16px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background:#FFFFFF;border-radius:16px;overflow:hidden;">
      <tr><td align="center" bgcolor="${NAVY}" style="background:${NAVY};padding:28px 24px;">
        <img src="cid:gamearc-logo" width="200" alt="GameArc" style="display:block;width:200px;max-width:100%;height:auto;border:0;">
      </td></tr>
      <tr><td style="height:4px;background:${LIME};font-size:0;line-height:0;">&nbsp;</td></tr>
      <tr><td dir="rtl" style="padding:32px;font-family:${FONT};color:${NAVY};text-align:right;">
        <p style="margin:0 0 24px;font-size:15px;line-height:1.9;">${escapeHtml(t.ar(game))}</p>
        <p style="margin:0 0 24px;text-align:center;"><a href="${escapeHtml(orderUrl)}" style="display:inline-block;background:${LIME};color:${NAVY};font-size:15px;font-weight:bold;text-decoration:none;padding:14px 32px;border-radius:12px;">${t.button}</a></p>
        <p dir="ltr" style="margin:0;font-size:13px;line-height:1.7;color:${MUTED};text-align:left;">${escapeHtml(t.en(game))}</p>
      </td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>`;
  return {
    to,
    subject,
    text: [t.ar(game), '', t.en(game), '', orderUrl].join('\n'),
    html,
    attachments: [{ filename: 'gamearc.png', path: LOGO, cid: 'gamearc-logo' }],
  };
}
