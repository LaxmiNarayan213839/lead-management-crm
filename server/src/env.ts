import dotenv from 'dotenv';

dotenv.config();

export const env = {
  PORT: Number(process.env.PORT ?? 4000),
  MONGODB_URI: process.env.MONGODB_URI ?? '',
  NODE_ENV: process.env.NODE_ENV ?? 'development',
  CLIENT_ORIGIN: process.env.CLIENT_ORIGIN ?? '*',
};
