import { config as loadEnv } from 'dotenv';
import { z } from 'zod';

loadEnv();

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(4000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  FRONTEND_URL: z.string().url().default('http://localhost:5173'),
  AWS_REGION: z.string().trim().min(1, 'AWS_REGION is required'),
  AWS_BEARER_TOKEN_BEDROCK: z
    .string()
    .trim()
    .min(1, 'AWS_BEARER_TOKEN_BEDROCK is required'),
  BEDROCK_MODEL_ID: z.preprocess(
    (value) => value ?? process.env.BEDROCK_MODEL,
    z.string().trim().min(1, 'BEDROCK_MODEL_ID is required'),
  ),
  MONGODB: z.string().min(1, 'MongoDB connection string is required'),
  MONGODB_DATABASE: z.string().min(1).optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
