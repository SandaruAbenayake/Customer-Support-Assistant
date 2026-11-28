import { createApp } from './app';
import { env } from './config/env';
import { MongoClient } from 'mongodb';

const client = new MongoClient(env.MONGODB);

async function startServer(): Promise<void> {
  await client.connect();
  console.log('Connected to MongoDB');

  const db = env.MONGODB_DATABASE
    ? client.db(env.MONGODB_DATABASE)
    : client.db();
  const app = createApp(db);

  app.listen(env.PORT, () => {
    console.log(`Customer Support API listening on http://localhost:${env.PORT}`);
    console.log(`Health check: http://localhost:${env.PORT}/api/health`);
    console.log(`Environment: ${env.NODE_ENV}`);
  });
}

startServer().catch((error: unknown) => {
  const name = error instanceof Error ? error.name : 'UnknownError';
  const code =
    error && typeof error === 'object' && 'code' in error &&
    (typeof error.code === 'string' || typeof error.code === 'number')
      ? `, code ${error.code}`
      : '';
  console.error(`Unable to start API (${name}${code}).`);
  process.exit(1);
});
