import { PrismaClient } from '@prisma/client';

<<<<<<< HEAD
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
=======
const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });
<<<<<<< HEAD
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
=======

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
