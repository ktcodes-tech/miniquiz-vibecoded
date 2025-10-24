import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db.js';
import { parseOptions } from '../domain/questions.js';
import { validateRequest } from '../middleware/validate.js';
import type { ValidateAnswerResponse } from '../types/api.js';

const router = Router();

const validateBodySchema = z.object({
  questionId: z.string().min(1),
  selectedIndex: z.number().int().min(0),
  sessionId: z.string().min(1).optional(),
});

router.post(
  '/validate',
  validateRequest({ body: validateBodySchema }),
  async (req, res, next) => {
    try {
      const { questionId, selectedIndex, sessionId } = req.body as z.infer<typeof validateBodySchema>;
      const question = await prisma.question.findUnique({ where: { id: questionId } });

      if (!question) {
        res.status(404).json({ error: { message: 'Question not found' } });
        return;
      }

      const options = parseOptions(question.options);
      const withinRange = selectedIndex >= 0 && selectedIndex < options.length;
      const correctIndex = question.correctIndex;
      const correct = withinRange && selectedIndex === correctIndex;

      if (sessionId) {
        await prisma.answered.upsert({
          where: { sessionId_questionId: { sessionId, questionId } },
          update: { correct },
          create: { sessionId, questionId, correct },
        });
      }

      const response: ValidateAnswerResponse = {
        correct,
        correctIndex,
        explanation: correct
          ? 'Nice work! You chose the right answer.'
          : `The correct answer is option #${correctIndex + 1}.`,
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  },
);

export const answersRouter = router;
