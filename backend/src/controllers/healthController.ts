import type { Request, Response } from 'express';
import type { ApiMessageResponse } from '../types/chat';

export function getHealth(_req: Request, res: Response): void {
  const body: ApiMessageResponse = {
    success: true,
    message: 'Customer Support API is running',
  };
  res.status(200).json(body);
}
