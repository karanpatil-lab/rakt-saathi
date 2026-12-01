import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  PORT: z.coerce.number().default(4000),
  CLIENT_ORIGIN: z.string().default('http://localhost:5173'),
  NODE_ENV: z.string().default('development'),
  DEFAULT_RADIUS_KM: z.coerce.number().default(25),
  MIN_DONATION_INTERVAL_DAYS: z.coerce.number().default(90)
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}
export const env = parsed.data;
// Allowed browser origins. Trailing slashes are removed because browsers send origins without them.
export const clientOrigins = env.CLIENT_ORIGIN.split(',').map((s) => s.trim().replace(/\/+$/, '')).filter(Boolean);
export const isProd = env.NODE_ENV === 'production';
if (isProd && clientOrigins.every((o) => o.includes('localhost'))) {
  console.warn('WARNING: CLIENT_ORIGIN only contains localhost. Set it to your deployed frontend URL or the browser will block API calls.');
}
