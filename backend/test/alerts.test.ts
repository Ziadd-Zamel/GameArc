import { beforeEach, describe, expect, it, vi } from 'vitest';
import { adminAlertEmail } from '../src/lib/emails/admin-alert';
import type { Mail } from '../src/lib/mailer';
import { MAX_ALERTS_PER_DAY, sendAlerts } from '../src/modules/alerts/alerts.service';
import { createOrder, createProvider, createUser, createZone, prisma, resetDb } from './helpers/db';

const sendMail = vi.hoisted(() => vi.fn<(mail: Mail) => Promise<void>>());
vi.mock('../src/lib/mailer', () => ({ sendMail, sendMailInBackground: sendMail }));
// No supplier is ever asked for a balance: only the saved ones are read
vi.mock('../src/modules/providers/adapters', () => ({
  getAdapter: () => undefined,
  supportedProviderSlugs: ['fake'],
}));

const TO = 'owner@test.invalid';
const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000);
let base: { userId: string; zoneId: string };

const failedLog = (order: { id: string; number: number }) =>
  prisma.activityLog.create({
    data: {
      area: 'ORDER',
      action: 'order.failed',
      level: 'ERROR',
      message: `Order #${order.number} failed: out of stock`,
      targetType: 'order',
      targetId: order.id,
    },
  });
const lastMail = () => sendMail.mock.calls.at(-1)![0];

beforeEach(async () => {
  await resetDb();
  sendMail.mockReset().mockResolvedValue();
  const zone = await createZone('EG', 'EGP');
  base = { userId: (await createUser({ zoneId: zone.id })).id, zoneId: zone.id };
});

describe('problem alerts by email', () => {
  it('emails a failed order once, and again when it fails after a retry', async () => {
    const order = await createOrder({ ...base, status: 'FAILED', paidAt: new Date() });
    await failedLog(order);
    expect(await sendAlerts(TO)).toBe(1);
    expect(lastMail().to).toBe(TO);
    expect(lastMail().text).toContain(`#${order.number}`);

    expect(await sendAlerts(TO)).toBe(0);
    expect(sendMail).toHaveBeenCalledTimes(1);

    await failedLog(order);
    expect(await sendAlerts(TO)).toBe(1);
  });

  it('puts several problems in one email', async () => {
    const provider = await createProvider('fake');
    await prisma.provider.update({ where: { id: provider.id }, data: { balance: 3, lowBalanceAlert: 10 } });
    await failedLog(await createOrder({ ...base, status: 'FAILED', paidAt: new Date() }));
    await createOrder({ ...base, status: 'PAID', paidAt: ago(20) });
    await prisma.activityLog.create({
      data: { area: 'PAYMENT', action: 'payment.paid_twice', level: 'WARNING', message: 'Paid twice' },
    });
    expect(await sendAlerts(TO)).toBe(4);
    expect(sendMail).toHaveBeenCalledTimes(1);
  });

  it('says nothing about test orders, ordinary warnings or orders still on time', async () => {
    await failedLog(await createOrder({ ...base, status: 'FAILED', isTest: true, paidAt: new Date() }));
    await createOrder({ ...base, status: 'PAID', paidAt: ago(2) });
    await prisma.activityLog.create({
      data: { area: 'ACCOUNT', action: 'account.login_failed', level: 'WARNING', message: 'Failed login' },
    });
    expect(await sendAlerts(TO)).toBe(0);
    expect(sendMail).not.toHaveBeenCalled();
  });

  it('gives a login top-up its hour before calling it stuck', async () => {
    const order = await createOrder({ ...base, status: 'PROCESSING', paidAt: ago(50) });
    const at = (minutes: number) =>
      prisma.order.update({
        where: { id: order.id },
        data: { updatedAt: ago(minutes), checkoutData: { loginTopup: 'required' } },
      });
    await at(45);
    expect(await sendAlerts(TO)).toBe(0);
    await at(70);
    expect(await sendAlerts(TO)).toBe(1);
  });

  it('tries again when the mail could not be sent', async () => {
    await failedLog(await createOrder({ ...base, status: 'FAILED', paidAt: new Date() }));
    sendMail.mockRejectedValueOnce(new Error('mail server down'));
    await expect(sendAlerts(TO)).rejects.toThrow('mail server down');
    expect(await sendAlerts(TO)).toBe(1);
  });

  it('stops at the daily limit, so customers keep getting their codes', async () => {
    await prisma.activityLog.createMany({
      data: Array.from({ length: MAX_ALERTS_PER_DAY }, () => ({
        area: 'STORE',
        action: 'alert.sent',
        message: 'x',
        details: { keys: [] },
      })),
    });
    await failedLog(await createOrder({ ...base, status: 'FAILED', paidAt: new Date() }));
    expect(await sendAlerts(TO)).toBe(0);
  });

  it('never puts markup from a log message in the email', () => {
    const mail = adminAlertEmail({
      to: TO,
      site: 'x',
      lines: [{ title: 'ت', detail: '<img src=x onerror=1>' }],
    });
    expect(mail.html).not.toContain('<img src=x');
    expect(mail.html).toContain('&lt;img src=x');
  });
});
