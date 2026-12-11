/**
 * Creates a dashboard admin, asking for the email, name and password at the prompt (the password is not shown
 * and never lands in a file, an env var or the shell history). For the first admin in production, where the
 * seed refuses to run. Inside the API container:
 *
 *   node dist/cli/create-admin.js
 *
 * An email that already has an account is refused: nothing is changed.
 */
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';
import { z } from 'zod';
import { hashPassword } from '../lib/password';
import { prisma } from '../lib/prisma';
import { emailField } from '../utils/validators';

const passwordRule = z.string().min(12, 'use at least 12 characters').max(128, 'use at most 128 characters');

let muted = false;
const output = new Writable({
  write(chunk, _encoding, done) {
    if (!muted) process.stdout.write(chunk);
    done();
  },
});
// In a terminal, readline echoes what is typed through `output`: muted while the password is typed
const rl = createInterface({ input: process.stdin, output, terminal: Boolean(process.stdin.isTTY) });
// Lines are queued, so answers typed (or piped) ahead of their question are not lost
const lines = rl[Symbol.asyncIterator]();

async function ask(question: string, hidden = false) {
  process.stdout.write(question);
  muted = hidden;
  const next = await lines.next();
  muted = false;
  if (hidden) process.stdout.write('\n');
  if (next.done) throw new Error('Input ended before every answer was given. Nothing was changed.');
  return next.value;
}

async function main() {
  const email = emailField.safeParse(await ask('Admin email: '));
  if (!email.success) throw new Error('That is not a valid email.');
  if (await prisma.user.findUnique({ where: { email: email.data }, select: { id: true } })) {
    throw new Error('An account with this email already exists. Nothing was changed.');
  }

  const name = (await ask('Name (optional): ')).trim().slice(0, 100) || null;

  const password = passwordRule.safeParse(await ask('Password: ', true));
  if (!password.success) throw new Error(`Password: ${password.error.issues[0]?.message}`);
  if ((await ask('Password again: ', true)) !== password.data) throw new Error('The passwords differ.');

  const admin = await prisma.user.create({
    data: { email: email.data, name, password: await hashPassword(password.data), role: 'ADMIN' },
    select: { email: true },
  });
  console.log(`Admin ${admin.email} created. Sign in on the dashboard.`);
}

main()
  .catch((err: unknown) => {
    console.error(err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(async () => {
    rl.close();
    await prisma.$disconnect();
  });
