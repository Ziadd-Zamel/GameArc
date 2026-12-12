import request from 'supertest';
import { createApp } from '../../src/app';

const app = createApp();
let ipCounter = 0;

/** A fresh client address per request (X-Forwarded-For, TRUST_PROXY=1), so per-IP rate limits don't leak between tests */
export function nextIp() {
  ipCounter++;
  return `10.${(ipCounter >> 16) & 255}.${(ipCounter >> 8) & 255}.${ipCounter & 255}`;
}

type Method = 'get' | 'post' | 'patch' | 'put' | 'delete';

/** A request to the real Express app (no server, no network) */
export function http(method: Method, path: string, opts: { token?: string; ip?: string } = {}) {
  const test = request(app)
    [method](path)
    .set('X-Forwarded-For', opts.ip ?? nextIp());
  return opts.token ? test.set('Authorization', `Bearer ${opts.token}`) : test;
}

export { app };
