import { defineConfig } from 'vitest/config';

/**
 * The environment every test runs with. Dummy values only: no real payment, supplier, SMS, R2 or SMTP key is
 * ever set, so the code can't reach those services (and the network guard in setup.ts blocks it anyway).
 *
 * The database comes from TEST_DATABASE_URL, never DATABASE_URL, so a developer's shell pointing at another
 * database can't be picked up by accident. It must be a local database whose name ends in _test or _ci
 * (checked in safety.ts before anything connects).
 */
// 127.0.0.1, not localhost: Node tries ::1 first and the test container listens on IPv4 only (2x slower suite)
const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://ci:ci@127.0.0.1:5433/gamearc_test?schema=public';

const testEnv: Record<string, string> = {
  NODE_ENV: 'test',
  // Don't read backend/.env: a developer's real keys must never reach a test
  DOTENV_CONFIG_PATH: 'test/.env.does-not-exist',
  DATABASE_URL: TEST_DATABASE_URL,
  JWT_ACCESS_SECRET: 'test-only-jwt-secret-not-used-anywhere-000000',
  JWT_ISSUER: 'api',
  // 32 bytes, base64url. Test-only
  CODES_ENCRYPTION_KEY: 'dGVzdC1vbmx5LWNvZGVzLWtleS0zMi1ieXRlcyEhISE',
  // Signs the fake Cashly webhooks the tests send. No Cashly secret key: online payment stays off
  CASHLY_WEBHOOK_SECRET: 'test-only-cashly-webhook-secret',
  CASHLY_SECRET_KEY: '',
  FOXRELOAD_API_KEY: '',
  GALAXYLINK_CLIENT_ID: '',
  GALAXYLINK_API_KEY: '',
  GAMESDROP_SHOP_TOKEN: '',
  FAZERCARDS_API_KEY: '',
  FAZERCARDS_WEBHOOK_SECRET: '',
  RESELLCODES_API_KEY: '',
  R2_ACCOUNT_ID: '',
  R2_ACCESS_KEY_ID: '',
  R2_SECRET_ACCESS_KEY: '',
  R2_BUCKET: '',
  R2_PUBLIC_URL: '',
  SMTP_HOST: '',
  SMTP_USER: '',
  SMTP_PASSWORD: '',
  SMS_PROVIDER: 'off',
  PROVIDER_SYNC_INTERVAL_MINUTES: '0',
  PUBLIC_URL: 'http://localhost:3000',
  APP_URL: 'http://localhost:5173',
  CORS_ORIGIN: 'http://localhost:5173',
  // One proxy hop: each test request sends its own X-Forwarded-For, so per-IP rate limits don't leak between tests
  TRUST_PROXY: '1',
  // The store's server key (test-only): with it, X-Client-IP is trusted as the shopper's IP
  STORE_SERVER_KEY: 'test-only-store-server-key-0000000000000',
  UPLOAD_DIR: 'test/.uploads',
  LOG_LEVEL: 'silent',
};

export default defineConfig({
  test: {
    environment: 'node',
    include: ['test/**/*.test.ts'],
    globalSetup: ['test/global-setup.ts'],
    setupFiles: ['test/setup.ts'],
    env: testEnv,
    // One shared test database: files run one after another, each starting from empty tables
    fileParallelism: false,
    testTimeout: 20_000,
    hookTimeout: 60_000,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json-summary'],
      // The business-critical modules the tests target
      include: [
        'src/modules/auth/auth.service.ts',
        'src/modules/auth/sessions.service.ts',
        'src/modules/auth/email-codes.service.ts',
        'src/modules/checkout/checkout.service.ts',
        'src/modules/users/users.service.ts',
        'src/middlewares/auth.ts',
        'src/config/roles.ts',
        'src/config/env.ts',
        'src/modules/payments/cashly.ts',
        'src/modules/payments/payments.service.ts',
        'src/modules/payments/payments.routes.ts',
        'src/modules/orders/orders.fulfillment.ts',
        'src/modules/orders/orders.offers.ts',
        'src/modules/orders/orders.service.ts',
        'src/lib/code-vault.ts',
        'src/modules/uploads/uploads.service.ts',
        'src/modules/store-pages/store-pages.service.ts',
        'src/middlewares/error-handler.ts',
      ],
    },
  },
});
