import { z } from 'zod';

// Every setting the API reads from the environment, checked once at startup.
// A missing or malformed value stops the app with a clear error instead of
// failing later on the first request.
export const envSchema = z.object({
  DATABASE_URL: z
    .string()
    .min(1)
    .refine((v) => /^postgres(ql)?:\/\//.test(v), {
      message: 'must start with postgres:// or postgresql://',
    }),
  PORT: z.coerce.number().int().positive().default(4000),
  WEB_ORIGIN: z.url().default('http://localhost:3000'),
  // Signs the access tokens (JWTs). Anyone who has it can sign in as anyone,
  // so it lives only in .env.local / the server's environment.
  JWT_SECRET: z.string().min(32, 'must be at least 32 characters'),
});

export type Env = z.infer<typeof envSchema>;
