import { PrismaClient } from '@prisma/client';
import { env } from './env.js';

const prismaLogger = env.isProduction ? undefined : (['query', 'info', 'warn'] as const).slice();

export const prisma = new PrismaClient({
  log: prismaLogger,
});

export async function disconnectPrisma() {
  await prisma.$disconnect();
}
