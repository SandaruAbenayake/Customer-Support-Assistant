import { Bot, RotateCcw, User } from 'lucide-react';
import type { ChatMessage as ChatMessageType } from '../../types/chat';
import { formatTimestamp } from '../../utils/format';

interface ChatMessageProps {
  message: ChatMessageType;
  onRetry?: () => void;
  retryDisabled?: boolean;
}

export function ChatMessage({
  message,
  onRetry,
  retryDisabled = false,
}: ChatMessageProps) {
  const isUser = message.role === 'user';

  return (
    <div
      className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
      data-role={message.role}
    >
      {!isUser ? (
        <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-700 text-white">
          <Bot className="h-4 w-4" aria-hidden />
        </div>
      ) : null}

      <div className={`max-w-[85%] sm:max-w-[75%] ${isUser ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
        <div
          className={`rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
            isUser
              ? 'rounded-br-md bg-slate-900 text-white'
              : 'rounded-bl-md bg-slate-100 text-slate-800'
          }`}
        >
          {message.content}
        </div>
        <time className="px-1 text-xs text-slate-400" dateTime={message.createdAt}>
          {formatTimestamp(message.createdAt)}
        </time>
        {message.status === 'failed' && onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            disabled={retryDisabled}
            className="inline-flex items-center gap-1 px-1 text-xs font-medium text-red-700 hover:text-red-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw className="h-3 w-3" aria-hidden />
            Retry sending
          </button>
        ) : null}
      </div>

      {isUser ? (
        <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white">
          <User className="h-4 w-4" aria-hidden />
        </div>
      ) : null}
    </div>
  );
}
