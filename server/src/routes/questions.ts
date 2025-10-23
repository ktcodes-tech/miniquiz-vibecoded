import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db';
import { takeRandom, toPublicQuestion } from '../domain/questions';
import { validateRequest } from '../middleware/validate';

const router = Router();

const randomQuerySchema = z.object({
  count: z.coerce.number().int().min(1).max(10).default(3),
  category: z.string().optional(),
});

router.get(
  '/random',
  validateRequest({ query: randomQuerySchema }),
  async (req, res, next) => {
    try {
      const { count, category } = req.query as z.infer<typeof randomQuerySchema>;

      const where = category ? { category } : undefined;
      let questions = await prisma.question.findMany({ where });

      if (questions.length === 0 && category) {
        // Fallback to any questions if category not found
        questions = await prisma.question.findMany();
      }

      const selected = takeRandom(questions, count).map(toPublicQuestion);

      res.json(selected);
    } catch (error) {
      next(error);
    }
  },
);

const questionIdParams = z.object({
  id: z.string().min(1),
});

router.get(
  '/:id',
  validateRequest({ params: questionIdParams }),
  async (req, res, next) => {
    try {
      const { id } = req.params as z.infer<typeof questionIdParams>;
      const question = await prisma.question.findUnique({ where: { id } });
      if (!question) {
        res.status(404).json({ error: { message: 'Question not found' } });
        return;
      }
      res.json(toPublicQuestion(question));
    } catch (error) {
      next(error);
    }
  },
);

export const questionsRouter = router;
