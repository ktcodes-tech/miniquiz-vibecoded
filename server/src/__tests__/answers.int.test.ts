import request from 'supertest';
import { beforeAll, beforeEach, afterAll, describe, expect, it } from 'vitest';
import type { PrismaClient } from '@prisma/client';
import type { Express } from 'express';

let prisma: PrismaClient;
let app: Express;
let questionId: string;
let sessionId: string;

beforeAll(async () => {
  process.env.DATABASE_URL = 'file:./prisma/test.db';
  process.env.PORT = '0';
  process.env.NODE_ENV = 'test';

  const dbModule = await import('../db.js');
  prisma = dbModule.prisma;
  const appModule = await import('../index.js');
  app = appModule.default;

  await prisma.$executeRawUnsafe('PRAGMA foreign_keys = ON');

  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "Question" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "prompt" TEXT NOT NULL,
      "options" TEXT NOT NULL,
      "correctIndex" INTEGER NOT NULL,
      "category" TEXT NOT NULL,
      "difficulty" TEXT NOT NULL
    );
  `);

  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "Session" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "startedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "durationSec" INTEGER NOT NULL
    );
  `);

  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "Answered" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "sessionId" TEXT NOT NULL,
      "questionId" TEXT NOT NULL,
      "correct" INTEGER NOT NULL,
      FOREIGN KEY ("sessionId") REFERENCES "Session" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
      FOREIGN KEY ("questionId") REFERENCES "Question" ("id") ON DELETE CASCADE ON UPDATE CASCADE
    );
  `);

  await prisma.$executeRawUnsafe(`
    CREATE UNIQUE INDEX IF NOT EXISTS "Answered_sessionId_questionId_key"
    ON "Answered" ("sessionId", "questionId");
  `);

  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "Score" (
      "sessionId" TEXT NOT NULL PRIMARY KEY,
      "totalAnswered" INTEGER NOT NULL,
      "correctCount" INTEGER NOT NULL,
      "currentScore" INTEGER NOT NULL,
      FOREIGN KEY ("sessionId") REFERENCES "Session" ("id") ON DELETE CASCADE ON UPDATE CASCADE
    );
  `);

  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "Leaderboard" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "name" TEXT NOT NULL,
      "score" INTEGER NOT NULL,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
});

beforeEach(async () => {
  await prisma.answered.deleteMany();
  await prisma.score.deleteMany();
  await prisma.leaderboard.deleteMany();
  await prisma.session.deleteMany();
  await prisma.question.deleteMany();

  const question = await prisma.question.create({
    data: {
      prompt: 'Test prompt',
      options: JSON.stringify(['A', 'B', 'C']),
      correctIndex: 2,
      category: 'test',
      difficulty: 'easy',
    },
  });
  questionId = question.id;

  const session = await prisma.session.create({
    data: {
      durationSec: 60,
    },
  });
  sessionId = session.id;
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('POST /api/answers/validate', () => {
  it('validates answers correctly', async () => {
    const incorrect = await request(app)
      .post('/api/answers/validate')
      .send({ questionId, selectedIndex: 1, sessionId });

    expect(incorrect.status).toBe(200);
    expect(incorrect.body.correct).toBe(false);
    expect(incorrect.body.correctIndex).toBe(2);

    const correct = await request(app)
      .post('/api/answers/validate')
      .send({ questionId, selectedIndex: 2, sessionId });

    expect(correct.status).toBe(200);
    expect(correct.body.correct).toBe(true);
  });
});

describe('POST /api/scores/apply', () => {
  it('applies scores idempotently and ignores client tampering', async () => {
    await request(app)
      .post('/api/answers/validate')
      .send({ questionId, selectedIndex: 1, sessionId });

    const first = await request(app)
      .post('/api/scores/apply')
      .send({ sessionId, questionId, correct: true });

    expect(first.status).toBe(200);
    expect(first.body.currentScore).toBe(0);
    expect(first.body.totalAnswered).toBe(1);
    expect(first.body.correctCount).toBe(0);

    const second = await request(app)
      .post('/api/scores/apply')
      .send({ sessionId, questionId, correct: true });

    expect(second.status).toBe(200);
    expect(second.body.currentScore).toBe(0);
    expect(second.body.totalAnswered).toBe(1);

    await request(app)
      .post('/api/answers/validate')
      .send({ questionId, selectedIndex: 2, sessionId });

    const third = await request(app)
      .post('/api/scores/apply')
      .send({ sessionId, questionId, correct: false });

    expect(third.status).toBe(200);
    expect(third.body.currentScore).toBe(10);
    expect(third.body.correctCount).toBe(1);
    expect(third.body.totalAnswered).toBe(1);
  });
});
