import { useEffect, useRef } from 'react';
import type { ChatMessage as ChatMessageType } from '../../types/chat';
import { ChatMessage } from './ChatMessage';
import { TypingIndicator } from './TypingIndicator';

interface ChatContainerProps {
  messages: ChatMessageType[];
  isTyping?: boolean;
  onRetry?: (messageId: string) => void;
}

export function ChatContainer({
  messages,
  isTyping = false,
  onRetry,
}: ChatContainerProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 overflow-y-auto px-4 py-6">
      {messages.map((message) => (
        <ChatMessage
          key={message.id}
          message={message}
          onRetry={onRetry ? () => onRetry(message.id) : undefined}
          retryDisabled={isTyping}
        />
      ))}

      {isTyping ? (
        <div className="flex items-start gap-3">
          <div className="mt-1 h-8 w-8 shrink-0 rounded-full bg-teal-700" aria-hidden />
          <div className="rounded-2xl rounded-bl-md bg-slate-100 px-4 py-2">
            <TypingIndicator />
          </div>
        </div>
      ) : null}

      <div ref={bottomRef} />
    </div>
  );
}
