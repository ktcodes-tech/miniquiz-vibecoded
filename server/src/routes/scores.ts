import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db.js';
import { applyScoreSnapshot, type ScoreSnapshot } from '../domain/scoring.js';
import { validateRequest } from '../middleware/validate.js';
import type { ScoreState } from '../types/api.js';

const router = Router();

const applyBodySchema = z.object({
  sessionId: z.string().min(1),
  questionId: z.string().min(1),
  correct: z.boolean(),
});

function toScoreState(score: { sessionId: string; totalAnswered: number; correctCount: number; currentScore: number }): ScoreState {
  return {
    sessionId: score.sessionId,
    totalAnswered: score.totalAnswered,
    correctCount: score.correctCount,
    currentScore: score.currentScore,
  };
}
router.post(
  '/apply',
  validateRequest({ body: applyBodySchema }),
  async (req, res, next) => {
    try {
      const { sessionId, questionId, correct: clientCorrect } = req.body as z.infer<typeof applyBodySchema>;

      const session = await prisma.session.findUnique({ where: { id: sessionId } });
      if (!session) {
        res.status(404).json({ error: { message: 'Session not found' } });
        return;
      }

      const answered = await prisma.answered.findUnique({
        where: {
          sessionId_questionId: { sessionId, questionId },
        },
      });

      if (!answered) {
        res.status(400).json({ error: { message: 'Answer must be validated before scoring' } });
        return;
      }

      if (clientCorrect !== answered.correct) {
        console.warn('Client provided mismatched correctness flag. Using server value instead.');
      }

      const score = await prisma.$transaction(async (tx) => {
        const answeredList = await tx.answered.findMany({
          where: { sessionId },
          orderBy: { id: 'asc' },
        });

        const snapshot = answeredList.reduce<ScoreSnapshot | null>(
          (current, item) => applyScoreSnapshot(current, item.correct),
          null,
        ) ?? { totalAnswered: 0, correctCount: 0, currentScore: 0 };

        return tx.score.upsert({
          where: { sessionId },
          update: {
            totalAnswered: snapshot.totalAnswered,
            correctCount: snapshot.correctCount,
            currentScore: snapshot.currentScore,
          },
          create: {
            sessionId,
            totalAnswered: snapshot.totalAnswered,
            correctCount: snapshot.correctCount,
            currentScore: snapshot.currentScore,
          },
        });
      });

      res.json(toScoreState(score));
    } catch (error) {
      next(error);
    }
  },
);

const currentQuerySchema = z.object({
  sessionId: z.string().min(1),
});

router.get(
  '/current',
  validateRequest({ query: currentQuerySchema }),
  async (req, res, next) => {
    try {
      const { sessionId } = req.query as z.infer<typeof currentQuerySchema>;

      let score = await prisma.score.findUnique({ where: { sessionId } });

      if (!score) {
        const answeredList = await prisma.answered.findMany({ where: { sessionId } });
        const snapshot = answeredList.reduce<ScoreSnapshot | null>(
          (current, item) => applyScoreSnapshot(current, item.correct),
          null,
        ) ?? { totalAnswered: 0, correctCount: 0, currentScore: 0 };
        score = {
          sessionId,
          totalAnswered: snapshot.totalAnswered,
          correctCount: snapshot.correctCount,
          currentScore: snapshot.currentScore,
        };
      }

      res.json(toScoreState(score));
    } catch (error) {
      next(error);
    }
  },
);

export const scoresRouter = router;
