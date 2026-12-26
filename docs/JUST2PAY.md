# Payments through Just2Pay (cards, wallets, InstaPay)

Just2Pay is another way to pay, used instead of Cashly when it is switched on. **It only simulates payments for now**: no card is charged, and no supplier is paid. It is off by default and can never run in Production.

## What customers can pay with

The store asks Just2Pay every 5 minutes what its page takes (`GET /payment-methods`) and names the choice by the answer: bank card, e-wallet, InstaPay, or any mix. A wallet or InstaPay shows by itself once Just2Pay says it works, and goes when it stops. Nothing needs a new deploy. Until the first answer, or when the answer is unclear, only "Bank card" shows. Dashboard → Payments shows it under **What it takes now**.

**One way to pay at a time.** Dashboard → Payments has a switch for each, and switching one on switches the other off. Customers never see both. Pages already open can still be paid. In Production it is always Cashly while Just2Pay only simulates payments.

## How it works

1. The customer picks Just2Pay's choice (such as "Bank card") at checkout, or on an unpaid order. The server prices the order and saves a payment (`payment_attempts`) with its own reference, key and exact request, then asks Just2Pay for a page.
2. The customer pays on Just2Pay's page and comes back to the order page. **Coming back proves nothing.**
3. The server asks Just2Pay's API about the page. It does so when a signed webhook arrives, when the customer looks at the order (at most every 10 seconds), and in a background check. An order therefore gets paid even with webhooks off.
4. The order is paid once, and only if the page id, reference, amount in piastres, currency, `livemode: false`, `simulated: true` and status all match. Anything missing or different is refused, and shown in the dashboard as an issue.

If a request gets no answer, it is sent again with the same key and body, so there is never a second page. An order moved from card to Cashly has its card page closed first.

## Why it can't spend real money

- The API does not start with `JUST2PAY_ENABLED=true` when `NODE_ENV=production`, unless `CASHLY_SANDBOX=true` (the Development server).
- Only `j2p_test_` keys are taken, and `JUST2PAY_SANDBOX=false` is refused.
- An order paid this way is marked as a test order. Suppliers without a test mode never receive it.
- There are no live payments and no refunds in the code.

## Setting up Development

1. In Coolify → Development → environment variables (API):

   ```
   JUST2PAY_ENABLED=true
   JUST2PAY_API_URL=https://ecomm.j2p.me
   JUST2PAY_API_KEY=<the j2p_test_ key>
   JUST2PAY_WEBHOOK_SECRET=<the webhook signing secret>
   JUST2PAY_SANDBOX=true
   ```

   `CASHLY_SANDBOX=true`, `PUBLIC_URL=https://dev.api.gamearck.com` and `APP_URL=https://dev.gamearck.com` must already be there.

2. Deploy. The database change runs by itself: it only adds columns and tables.
3. At Just2Pay, check that the return domain is `dev.gamearck.com` and the webhook is `https://dev.api.gamearck.com/api/v1/webhooks/just2pay`.
4. Dashboard → Payments → **Test the connection**. It should say the key works and list what Just2Pay takes.
5. At Just2Pay, press "Send test event". "Last test event" in the dashboard shows the time.
6. Dashboard → Payments → switch on **Pay with Just2Pay** (this switches Cashly off).
7. Dashboard → Settings → **Test mode** must be on, as for Cashly's sandbox. With it off, Development has nothing it may sell and every product says "out of stock".

In Production leave `JUST2PAY_ENABLED=false`, and set no key.

## Testing each outcome

Place an order on dev.gamearck.com, pick "Bank card", and choose the outcome on Just2Pay's test page.

| Outcome                     | Order page                                               | Dashboard → Payments            |
| --------------------------- | -------------------------------------------------------- | ------------------------------- |
| success                     | Paid, then handled as a test order                       | Paid                            |
| declined                    | "Payment not completed", can pay again                   | Failed, `provider_declined`     |
| 3ds_failed                  | Same                                                     | Failed, `authentication_failed` |
| cancelled                   | Same                                                     | Failed, `customer_cancelled`    |
| pending                     | Keeps waiting, then can pay again when the page runs out | In progress, then Expired       |
| expire (or wait 30 minutes) | Can pay again                                            | Expired                         |

Then try: back to the store without paying (stays unpaid), pay twice quickly (same page), and switch to Cashly in the dashboard, then pay an unpaid order there.

If a payment shows an issue such as an unclear answer, the API log names the fields Just2Pay sent (names only, never values). Just2Pay's documentation shows no sample answers, so the first real test is what proves the field names.

## Turning it off

- **At once:** switch Cashly on in the dashboard. Pages already open are still followed.
- **Fully:** `JUST2PAY_ENABLED=false` and redeploy. The store goes back to Cashly by itself, and unpaid orders are paid there.
- **Going back to older code:** safe. The older code ignores the new columns and tables, so leave them in place.
