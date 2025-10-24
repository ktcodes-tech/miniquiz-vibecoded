import type { Question } from '@prisma/client';
import type { QuestionPublic } from '../types/api.js';

export function parseOptions(options: string): string[] {
  try {
    const parsed = JSON.parse(options);
    if (Array.isArray(parsed) && parsed.every((opt) => typeof opt === 'string')) {
      return parsed;
    }
  } catch (error) {
    console.warn('Failed to parse options JSON', error);
  }
  return [];
}

export function toPublicQuestion(question: Question): QuestionPublic {
  return {
    id: question.id,
    prompt: question.prompt,
    options: parseOptions(question.options),
    category: question.category,
    difficulty: question.difficulty,
  };
}

export function shuffleQuestions<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function takeRandom<T>(items: T[], count: number): T[] {
  return shuffleQuestions(items).slice(0, Math.max(0, count));
}
