/** Runs before every db:* command: they may change or empty the database, so only a local throwaway one is allowed. */
import 'dotenv/config';
import { assertIsolatedDatabase } from '../src/lib/isolated-database';

try {
  // eslint-disable-next-line no-restricted-properties -- config/env.ts needs a full .env; this needs only the database
  assertIsolatedDatabase(process.env.DATABASE_URL);
} catch (err) {
  console.error((err as Error).message);
  process.exit(1);
}
