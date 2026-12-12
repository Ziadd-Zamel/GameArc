import { describe, expect, it, vi } from 'vitest';
import { emailCodeEmail } from '../src/lib/emails/email-code';
import { logger } from '../src/lib/logger';
import { sendMail } from '../src/lib/mailer';

describe('mailer without SMTP (development)', () => {
  it('logs who and what, never the body: mails carry one-time codes and reset links', async () => {
    const warn = vi.spyOn(logger, 'warn').mockImplementation(() => undefined);
    const mail = emailCodeEmail({
      to: 'a@test.invalid',
      code: '123456',
      minutes: 10,
      purpose: 'verify',
      locale: 'en',
    });
    await sendMail(mail);
    expect(warn).toHaveBeenCalledTimes(1);
    const logged = JSON.stringify(warn.mock.calls[0]);
    expect(logged).toContain('a@test.invalid');
    expect(logged).not.toContain('123456');
    expect(logged).not.toContain(mail.text);
    warn.mockRestore();
  });

  it('the code email page uses only constants for its language', () => {
    const ar = emailCodeEmail({
      to: 'a@test.invalid',
      code: '123456',
      minutes: 10,
      purpose: 'recover',
      locale: 'ar',
    });
    expect(ar.html).toContain('<html lang="ar" dir="rtl">');
  });
});
