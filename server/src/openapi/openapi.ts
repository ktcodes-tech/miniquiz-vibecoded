import { type OpenAPIV3 } from 'openapi-types';

export const openApiDocument: OpenAPIV3.Document = {
  openapi: '3.0.3',
  info: {
    title: 'MiniQuiz API',
    version: '1.0.0',
    description: 'REST API for the MiniQuiz application.',
  },
  servers: [
    { url: '/api', description: 'Relative base path' },
  ],
  components: {
    schemas: {
      SessionStartRequest: {
        type: 'object',
        required: ['durationSec'],
        properties: {
          durationSec: { type: 'integer', minimum: 10, maximum: 600 },
        },
      },
      SessionStartResponse: {
        type: 'object',
        required: ['sessionId', 'startedAt', 'durationSec', 'endsAt'],
        properties: {
          sessionId: { type: 'string' },
          startedAt: { type: 'string', format: 'date-time' },
          durationSec: { type: 'integer' },
          endsAt: { type: 'string', format: 'date-time' },
        },
      },
      SessionState: {
        type: 'object',
        required: ['sessionId', 'remainingSec', 'status'],
        properties: {
          sessionId: { type: 'string' },
          remainingSec: { type: 'integer', minimum: 0 },
          status: { type: 'string', enum: ['RUNNING', 'EXPIRED'] },
        },
      },
      QuestionPublic: {
        type: 'object',
        required: ['id', 'prompt', 'options', 'category', 'difficulty'],
        properties: {
          id: { type: 'string' },
          prompt: { type: 'string' },
          options: {
            type: 'array',
            items: { type: 'string' },
          },
          category: { type: 'string' },
          difficulty: { type: 'string', enum: ['easy', 'medium', 'hard'] },
        },
      },
      ValidateRequest: {
        type: 'object',
        required: ['questionId', 'selectedIndex'],
        properties: {
          questionId: { type: 'string' },
          selectedIndex: { type: 'integer', minimum: 0 },
          sessionId: { type: 'string', description: 'Optional session identifier to persist validated answers.' },
        },
      },
      ValidateResponse: {
        type: 'object',
        required: ['correct', 'correctIndex', 'explanation'],
        properties: {
          correct: { type: 'boolean' },
          correctIndex: { type: 'integer', minimum: 0 },
          explanation: { type: 'string' },
        },
      },
      ScoreApplyRequest: {
        type: 'object',
        required: ['sessionId', 'questionId', 'correct'],
        properties: {
          sessionId: { type: 'string' },
          questionId: { type: 'string' },
          correct: { type: 'boolean' },
        },
      },
      ScoreState: {
        type: 'object',
        required: ['sessionId', 'totalAnswered', 'correctCount', 'currentScore'],
        properties: {
          sessionId: { type: 'string' },
          totalAnswered: { type: 'integer', minimum: 0 },
          correctCount: { type: 'integer', minimum: 0 },
          currentScore: { type: 'integer', minimum: 0 },
        },
      },
      LeaderboardSubmitRequest: {
        type: 'object',
        required: ['sessionId', 'name'],
        properties: {
          sessionId: { type: 'string' },
          name: { type: 'string', minLength: 1, maxLength: 40 },
        },
      },
      LeaderboardEntry: {
        type: 'object',
        required: ['name', 'score', 'createdAt'],
        properties: {
          name: { type: 'string' },
          score: { type: 'integer' },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      ErrorResponse: {
        type: 'object',
        required: ['error'],
        properties: {
          error: {
            type: 'object',
            required: ['message'],
            properties: {
              message: { type: 'string' },
              details: {},
            },
          },
        },
      },
      OkResponse: {
        type: 'object',
        required: ['ok'],
        properties: {
          ok: { type: 'boolean' },
        },
      },
    },
  },
  paths: {
    '/session/start': {
      post: {
        summary: 'Start a new quiz session',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/SessionStartRequest' },
            },
          },
        },
        responses: {
          200: {
            description: 'Session started',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/SessionStartResponse' },
              },
            },
          },
          400: {
            description: 'Invalid request',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
    '/session/{sessionId}': {
      get: {
        summary: 'Get session state',
        parameters: [
          {
            in: 'path',
            name: 'sessionId',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: {
          200: {
            description: 'Session state',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/SessionState' },
              },
            },
          },
          404: {
            description: 'Session not found',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
    '/questions/random': {
      get: {
        summary: 'Fetch random questions',
        parameters: [
          {
            in: 'query',
            name: 'count',
            schema: { type: 'integer', default: 3 },
          },
          {
            in: 'query',
            name: 'category',
            schema: { type: 'string' },
          },
        ],
        responses: {
          200: {
            description: 'Random questions',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/QuestionPublic' },
                },
              },
            },
          },
        },
      },
    },
    '/questions/{id}': {
      get: {
        summary: 'Fetch question by id',
        parameters: [
          {
            in: 'path',
            name: 'id',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: {
          200: {
            description: 'Question',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/QuestionPublic' },
              },
            },
          },
          404: {
            description: 'Question not found',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
    '/answers/validate': {
      post: {
        summary: 'Validate an answer',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ValidateRequest' },
            },
          },
        },
        responses: {
          200: {
            description: 'Validation result',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ValidateResponse' },
              },
            },
          },
          404: {
            description: 'Question not found',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
    '/scores/apply': {
      post: {
        summary: 'Apply score for a question',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ScoreApplyRequest' },
            },
          },
        },
        responses: {
          200: {
            description: 'Score state',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ScoreState' },
              },
            },
          },
          400: {
            description: 'Invalid input',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
    '/scores/current': {
      get: {
        summary: 'Get current score for a session',
        parameters: [
          {
            in: 'query',
            name: 'sessionId',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: {
          200: {
            description: 'Score state',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ScoreState' },
              },
            },
          },
          404: {
            description: 'Score not found',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
    '/leaderboard/submit': {
      post: {
        summary: 'Submit score to leaderboard',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/LeaderboardSubmitRequest' },
            },
          },
        },
        responses: {
          200: {
            description: 'Submission accepted',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/OkResponse' },
              },
            },
          },
        },
      },
    },
    '/leaderboard': {
      get: {
        summary: 'List leaderboard entries',
        responses: {
          200: {
            description: 'Leaderboard',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/LeaderboardEntry' },
                },
              },
            },
          },
        },
      },
    },
  },
};
