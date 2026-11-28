import type { Request, Response } from 'express';
import type { ChatService } from '../services/chatService';
import type { ApiSuccessResponse, ChatRequest, ChatResponseData } from '../types/chat';

export function createChatController(chatService: ChatService) {
  return {
    async listConversations(_req: Request, res: Response): Promise<void> {
      const data = await chatService.listConversations();
      const body: ApiSuccessResponse<typeof data> = { success: true, data };
      res.status(200).json(body);
    },

    async sendMessage(req: Request, res: Response): Promise<void> {
      const payload = req.body as ChatRequest;
      const data = await chatService.sendMessage(payload);

      const body: ApiSuccessResponse<ChatResponseData> = {
        success: true,
        data,
      };

      res.status(200).json(body);
    },
  };
}
