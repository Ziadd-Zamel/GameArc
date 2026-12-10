/**
 * One-off: encrypts delivered codes stored before encryption (plain text). Safe to run again: sealed ones are skipped.
 * Run with the same CODES_ENCRYPTION_KEY the server uses:  npx tsx scripts/encrypt-delivered-codes.ts
 */
import { isSealed, sealCode } from '../src/lib/code-vault';
import { prisma } from '../src/lib/prisma';

async function main() {
  const orders = await prisma.order.findMany({
    where: { deliveredCodes: { isEmpty: false } },
    select: { id: true, deliveredCodes: true },
  });
  let changed = 0;
  for (const o of orders) {
    if (o.deliveredCodes.every(isSealed)) continue;
    await prisma.order.update({
      where: { id: o.id },
      data: { deliveredCodes: o.deliveredCodes.map((c) => (isSealed(c) ? c : sealCode(c))) },
    });
    changed++;
  }
  console.log(`Encrypted the codes of ${changed} order(s); ${orders.length - changed} already encrypted.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
