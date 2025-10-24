import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db.js';
import { validateRequest } from '../middleware/validate.js';
import type { LeaderboardEntry } from '../types/api.js';

const router = Router();

const submitBodySchema = z.object({
  sessionId: z.string().min(1),
  name: z.string().min(1).max(40),
});

router.post(
  '/submit',
  validateRequest({ body: submitBodySchema }),
  async (req, res, next) => {
    try {
      const { sessionId, name } = req.body as z.infer<typeof submitBodySchema>;

      const score = await prisma.score.findUnique({ where: { sessionId } });
      if (!score) {
        res.status(400).json({ error: { message: 'Score not found for session' } });
        return;
      }

      await prisma.leaderboard.create({
        data: {
          name,
          score: score.currentScore,
        },
      });

      res.json({ ok: true });
    } catch (error) {
      next(error);
    }
  },
);

router.get('/', async (_req, res, next) => {
  try {
    const entries = await prisma.leaderboard.findMany({
      take: 20,
      orderBy: [
        { score: 'desc' },
        { createdAt: 'asc' },
      ],
    });

    const payload: LeaderboardEntry[] = entries.map((entry) => ({
      name: entry.name,
      score: entry.score,
      createdAt: entry.createdAt.toISOString(),
    }));

    res.json(payload);
  } catch (error) {
    next(error);
  }
});

export const leaderboardRouter = router;
