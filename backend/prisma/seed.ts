import { PrismaClient, Role } from '@prisma/client';
import { hashPassword } from '../src/lib/password';

const prisma = new PrismaClient();

// Dev data only. Never run the seed against production.
async function main() {
  if (process.env.NODE_ENV === 'production') throw new Error('Refusing to seed in production');

  const password = await hashPassword('Password123!');

  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      phone: '+966500000001',
      name: 'Admin',
      password,
      role: Role.ADMIN,
    },
  });

  const egypt = await prisma.zone.upsert({
    where: { code: 'EG' },
    update: {},
    create: {
      code: 'EG',
      nameEn: 'Egypt',
      nameAr: 'مصر',
      dialCode: '+20',
      currencyCode: 'EGP',
      currencyEn: 'Egyptian Pound',
      currencyAr: 'جنيه مصري',
    },
  });

  const user = await prisma.user.upsert({
    where: { email: 'user@example.com' },
    update: {},
    create: {
      email: 'user@example.com',
      name: 'Demo User',
      password,
      zoneId: egypt.id,
    },
  });

  console.log('Seeded:', { admin: admin.email, user: user.email, password: 'Password123!' });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
