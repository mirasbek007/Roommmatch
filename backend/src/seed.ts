/**
 * Creates 20 invented students for a local demonstration. They describe no real person,
 * and nobody can sign in as them. Running it again changes nothing.
 */
import 'dotenv/config';
import { PrismaService } from './database/prisma.service.js';
import { Chores, Conflict } from './generated/prisma/enums.js';

const pick = <T>(values: readonly T[], i: number): T => values[i % values.length];

const prisma = new PrismaService();
for (let i = 0; i < 20; i++) {
  const email = `demo${i + 1}@example.test`;
  const budgetMin = 50_000 + (i % 5) * 10_000;
  await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      email,
      passwordHash: 'sign-in disabled',
      profile: { create: { displayName: `Demo student ${i + 1}`, university: 'Demo University' } },
      answers: {
        create: {
          bedtime: 22 + (i % 9) * 0.5,
          wake: 6 + (i % 7) * 0.5,
          cleanliness: 1 + ((i * 3) % 5),
          noise: 1 + ((i * 2) % 5),
          quietStudy: 1 + ((i * 4 + 1) % 5),
          guests: 1 + ((i + 2) % 5),
          smokes: i % 6 === 5,
          chores: pick(Object.values(Chores), i),
          conflict: pick(Object.values(Conflict), i + 1),
        },
      },
      preference: {
        create: {
          city: i % 4 === 3 ? 'Almaty' : 'Astana',
          budgetMin,
          budgetMax: budgetMin + 40_000,
          acceptsSmoker: i % 3 === 0,
          cityMandatory: true,
          budgetMandatory: i % 2 === 0,
          smokingMandatory: i % 4 === 0,
        },
      },
    },
  });
}
console.log('20 demo students are in the database');
await prisma.$disconnect();
