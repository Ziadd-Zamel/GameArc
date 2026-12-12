import type { Role } from '@prisma/client';

declare global {
  namespace Express {
    interface Request {
      /** sessionId: the signed-in device (logout ends it) */
      user?: { id: string; role: Role; sessionId: string };
    }
  }
}

export {};
