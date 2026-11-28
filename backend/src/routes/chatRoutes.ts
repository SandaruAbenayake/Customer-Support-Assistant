import { Router } from 'express';
import { z } from 'zod';
import { createChatController } from '../controllers/chatController';
import { validateBody } from '../middleware/validate';
import type { ChatService } from '../services/chatService';
import { asyncHandler } from '../utils/asyncHandler';

const MAX_MESSAGE_LENGTH = 2000;

const chatRequestSchema = z.object({
  message: z
    .string({ required_error: 'Message is required' })
    .trim()
    .min(1, 'Message cannot be empty')
    .max(MAX_MESSAGE_LENGTH, `Message must be at most ${MAX_MESSAGE_LENGTH} characters`),
  conversationId: z
    .string()
    .trim()
    .min(1, 'conversationId cannot be empty when provided')
    .max(100)
    .optional(),
  messageId: z.string().trim().min(1).max(100).optional(),
});

export function createChatRoutes(chatService: ChatService): Router {
  const router = Router();
  const controller = createChatController(chatService);

  router.get(
    '/',
    asyncHandler(async (req, res) => {
      await controller.listConversations(req, res);
    }),
  );

  router.post(
    '/',
    validateBody(chatRequestSchema),
    asyncHandler(async (req, res) => {
      await controller.sendMessage(req, res);
    }),
  );

  return router;
}
