import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { createChatRoutes } from './routes/chatRoutes';
import { healthRoutes } from './routes/healthRoutes';
import { createAIService } from './services/ai';
import { ChatService } from './services/chatService';

export function createApp() {
  const app = express();

  const aiService = createAIService();
  const chatService = new ChatService(aiService);

  app.use(helmet());
  app.use(
    cors({
      origin: env.FRONTEND_URL,
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    }),
  );
  app.use(express.json({ limit: '16kb' }));
  app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));

  app.use('/api/health', healthRoutes);
  app.use('/api/chat', createChatRoutes(chatService));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
