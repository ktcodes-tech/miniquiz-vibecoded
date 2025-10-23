import { PrismaClient } from '@prisma/client';
import { env } from './env';

const prismaLogger = env.isProduction ? undefined : ['query', 'info', 'warn'];

export const prisma = new PrismaClient({
  log: prismaLogger,
});

export async function disconnectPrisma() {
  await prisma.$disconnect();
}
