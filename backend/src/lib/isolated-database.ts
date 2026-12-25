export const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]', 'postgres']);

/**
 * Refuses any database that isn't a local throwaway one (name ending in _test or _ci). Development and Production are
 * the only lasting databases and only their own servers may reach them; a backend, seed, migration command or test on a
 * computer works on a database it may empty. Never prints the URL (it holds a password).
 */
export function assertIsolatedDatabase(url: string | undefined, variable = 'DATABASE_URL') {
  if (!url) throw new Error(`${variable} is not set (a local database ending in _test or _ci)`);
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error(`${variable} is not a valid URL`);
  }
  const name = parsed.pathname.replace(/^\//, '');
  if (!LOCAL_HOSTS.has(parsed.hostname) || !/(_test|_ci)$/.test(name)) {
    throw new Error(
      `Refusing host "${parsed.hostname}", database "${name}": outside the deployed servers only a local ` +
        'database whose name ends in _test or _ci is used',
    );
  }
  return parsed;
}
