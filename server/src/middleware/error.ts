import { Prisma } from '@prisma/client';
import { type NextFunction, type Request, type Response } from 'express';
import { ZodError } from 'zod';

interface JsonError {
  error: {
    message: string;
    details?: unknown;
  };
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response<JsonError>,
  _next: NextFunction,
) {
  const defaultMessage = err instanceof Error ? err.message : 'Unknown error';
  let status = 500;
  let details: unknown;

  if (err instanceof ZodError) {
    status = 400;
    details = err.issues;
  } else if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      status = 409;
    } else if (err.code === 'P2025') {
      status = 404;
    }
    details = { target: err.meta?.target };
  }

  res.status(status).json({
    error: {
      message: defaultMessage,
      ...(details ? { details } : {}),
    },
  });
}
