import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(8080),
  GCP_PROJECT_ID: z.string().min(1),
  ALLOWED_ORIGINS: z.string().default(''),
  LEADERBOARD_COLLECTION: z.string().default('leaderboard')
});

export const env = EnvSchema.parse(process.env);
