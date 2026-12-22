import path from 'node:path';
import type { Mail } from '../mailer';

const LOGO = path.resolve(__dirname, '../../../assets/email/wordmark.png');
const NAVY = '#0B1F3D';
const LIME = '#B6E63E';
const PAGE = '#F1F4F9';
const MUTED = '#5B6B82';
const FONT = 'Tahoma,Arial,sans-serif';

/** The rest of a long list is only counted: the dashboard has it */
const MAX_ROWS = 15;

export type AlertLine = {
  /** What happened, in Arabic */
  title: string;
  /** The log's own words, in English */
  detail: string;
};

/** Log messages can carry text from suppliers and customers: never markup in the mail */
const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Problems the store's owner should look at, in one email */
export function adminAlertEmail({ to, lines, site }: { to: string; lines: AlertLine[]; site: string }): Mail {
  const shown = lines.slice(0, MAX_ROWS);
  const more = lines.length - shown.length;
  const [first] = lines;
  const subject =
    first && lines.length === 1
      ? `تنبيه GameArc: ${first.title}`
      : `تنبيه GameArc: ${lines.length} مشاكل تحتاج متابعة`;
  const moreText = more > 0 ? `و${more} أخرى في لوحة التحكم.` : '';
  const footer = `افتح لوحة التحكم للمتابعة. الموقع: ${site}`;

  const rows = shown
    .map(
      (l) => `<tr><td dir="rtl" style="padding:14px 0;border-bottom:1px solid ${PAGE};">
          <p style="margin:0 0 4px;font-size:15px;font-weight:bold;line-height:1.7;">${escapeHtml(l.title)}</p>
          <p dir="ltr" style="margin:0;font-size:13px;line-height:1.6;color:${MUTED};text-align:left;">${escapeHtml(l.detail)}</p>
        </td></tr>`,
    )
    .join('');
  const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(subject)}</title></head>
<body style="margin:0;padding:0;background:${PAGE};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${PAGE};">
  <tr><td align="center" style="padding:32px 16px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background:#FFFFFF;border-radius:16px;overflow:hidden;">
      <tr><td align="center" bgcolor="${NAVY}" style="background:${NAVY};padding:28px 24px;">
        <img src="cid:gamearc-logo" width="200" alt="GameArc" style="display:block;width:200px;max-width:100%;height:auto;border:0;">
      </td></tr>
      <tr><td style="height:4px;background:${LIME};font-size:0;line-height:0;">&nbsp;</td></tr>
      <tr><td dir="rtl" style="padding:18px 32px 32px;font-family:${FONT};color:${NAVY};text-align:right;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows}</table>
        <p style="margin:18px 0 0;font-size:13px;line-height:1.8;color:${MUTED};">${moreText ? `${moreText}<br>` : ''}${escapeHtml(footer)}</p>
      </td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>`;
  const text = [...shown.map((l) => `${l.title}\n${l.detail}\n`), moreText, footer]
    .filter(Boolean)
    .join('\n');
  return {
    to,
    subject: subject.replace(/[\r\n]+/g, ' '),
    text,
    html,
    attachments: [{ filename: 'gamearc.png', path: LOGO, cid: 'gamearc-logo' }],
  };
}
