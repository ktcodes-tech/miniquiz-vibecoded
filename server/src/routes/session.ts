import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db.js';
import { validateRequest } from '../middleware/validate.js';
import type { SessionStartResponse, SessionState } from '../types/api.js';

const router = Router();

const startBodySchema = z.object({
  durationSec: z.number().int().min(10).max(600),
});

router.post(
  '/start',
  validateRequest({ body: startBodySchema }),
  async (req, res, next) => {
    try {
      const { durationSec } = req.body as z.infer<typeof startBodySchema>;
      const session = await prisma.session.create({
        data: {
          durationSec,
        },
      });

      const endsAt = new Date(session.startedAt.getTime() + session.durationSec * 1000);

      const payload: SessionStartResponse = {
        sessionId: session.id,
        startedAt: session.startedAt.toISOString(),
        durationSec: session.durationSec,
        endsAt: endsAt.toISOString(),
      };

      res.json(payload);
    } catch (error) {
      next(error);
    }
  },
);

const sessionIdParams = z.object({
  sessionId: z.string().min(1),
});

router.get(
  '/:sessionId',
  validateRequest({ params: sessionIdParams }),
  async (req, res, next) => {
    try {
      const { sessionId } = req.params as z.infer<typeof sessionIdParams>;
      const session = await prisma.session.findUnique({
        where: { id: sessionId },
      });

      if (!session) {
        res.status(404).json({ error: { message: 'Session not found' } });
        return;
      }

      const endsAt = new Date(session.startedAt.getTime() + session.durationSec * 1000);
      const now = new Date();
      const diffMs = Math.max(0, endsAt.getTime() - now.getTime());
      const remainingSec = Math.floor(diffMs / 1000);
      const status: SessionState['status'] = remainingSec > 0 ? 'RUNNING' : 'EXPIRED';

      const payload: SessionState = {
        sessionId: session.id,
        remainingSec,
        status,
      };

      res.json(payload);
    } catch (error) {
      next(error);
    }
  },
);

export const sessionRouter = router;
