import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import swaggerUi from 'swagger-ui-express';
import { env } from './env.js';
import { errorHandler } from './middleware/error.js';
import { answersRouter } from './routes/answers.js';
import { leaderboardRouter } from './routes/leaderboard.js';
import { questionsRouter } from './routes/questions.js';
import { scoresRouter } from './routes/scores.js';
import { sessionRouter } from './routes/session.js';
import { openApiDocument } from './openapi/openapi.js';

const app = express();
app.use(express.json());

app.use('/api/session', sessionRouter);
app.use('/api/questions', questionsRouter);
app.use('/api/answers', answersRouter);
app.use('/api/scores', scoresRouter);
app.use('/api/leaderboard', leaderboardRouter);
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApiDocument));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api', (_req, res) => {
  res.status(404).json({ error: { message: 'Not Found' } });
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

if (!env.isProduction) {
  console.log(`MiniQuiz server running in ${env.isProduction ? 'production' : 'development'} mode`);
}

const clientDir = env.clientDist
  ? path.resolve(process.cwd(), env.clientDist)
  : path.resolve(__dirname, '../client');

if (fs.existsSync(path.join(clientDir, 'index.html'))) {
  app.use(express.static(clientDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) {
      next();
      return;
    }
    res.sendFile(path.join(clientDir, 'index.html'));
  });
}

app.use(errorHandler);

if (process.env.NODE_ENV !== 'test') {
  app.listen(env.port, () => {
    console.log(`MiniQuiz API listening on port ${env.port}`);
  });
}

export default app;
