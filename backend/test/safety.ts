import net from 'node:net';

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]', 'postgres']);

/**
 * Refuses any database that isn't a local throwaway one: tests empty every table they touch.
 * Never prints the URL (it holds a password).
 */
export function assertSafeTestDatabase(url: string | undefined) {
  if (!url) throw new Error('Tests need TEST_DATABASE_URL (a local database ending in _test or _ci)');
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error('TEST_DATABASE_URL is not a valid URL');
  }
  const name = parsed.pathname.replace(/^\//, '');
  if (!LOCAL_HOSTS.has(parsed.hostname) || !/(_test|_ci)$/.test(name)) {
    throw new Error(
      `Refusing to run tests against host "${parsed.hostname}", database "${name}": ` +
        'tests only run on a local database whose name ends in _test or _ci',
    );
  }
  return parsed;
}

/** Hosts something tried to reach during the tests (blocked) */
export const blockedConnections: string[] = [];

/**
 * Blocks every outgoing TCP connection except to this machine and the test database, so no test can reach a
 * supplier, Cashly, R2, an SMTP server or any other real service, even by mistake. A blocked connection fails
 * the way a network error does (the caller sees an error), and is recorded in blockedConnections.
 */
export function blockOutgoingNetwork(databaseHost: string) {
  const allowed = new Set([...LOCAL_HOSTS, databaseHost]);
  const original = net.Socket.prototype.connect;
  type ConnectArgs = Parameters<typeof original>;

  net.Socket.prototype.connect = function guardedConnect(this: net.Socket, ...args: unknown[]) {
    const first = args[0];
    const options =
      first && typeof first === 'object'
        ? (first as { host?: string; path?: string })
        : { host: typeof args[1] === 'string' ? args[1] : 'localhost' };
    if (options.path) return original.apply(this, args as ConnectArgs); // local socket file
    const host = options.host ?? 'localhost';
    if (allowed.has(host)) return original.apply(this, args as ConnectArgs);
    blockedConnections.push(host);
    process.nextTick(() =>
      this.destroy(new Error(`Blocked outgoing connection to ${host} (tests may not use the network)`)),
    );
    return this;
  } as typeof original;
}
