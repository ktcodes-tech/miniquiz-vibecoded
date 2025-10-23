import { config as loadEnv } from 'dotenv';
import { z } from 'zod';

loadEnv();

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1000).max(65535).default(3010),
  DATABASE_URL: z.string().min(1),
  CLIENT_DIST: z.string().optional(),
  NODE_ENV: z.string().optional(),
});

const parsed = envSchema.parse(process.env);

export const env = {
  port: parsed.PORT,
  databaseUrl: parsed.DATABASE_URL,
  clientDist: parsed.CLIENT_DIST,
  isProduction: parsed.NODE_ENV === 'production',
};
