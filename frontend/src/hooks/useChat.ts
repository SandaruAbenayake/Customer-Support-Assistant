import { useCallback, useState } from 'react';
import { getErrorMessage, sendChatMessage } from '../services/api';
import type { ChatMessage, Conversation } from '../types/chat';
import { createId, deriveTitle } from '../utils/format';

interface UseChatResult {
  conversations: Conversation[];
  activeConversationId: string | null;
  activeConversation: Conversation | null;
  isSending: boolean;
  error: string | null;
  sendMessage: (content: string) => Promise<void>;
  startNewChat: () => void;
  selectConversation: (id: string) => void;
  clearError: () => void;
}

export function useChat(): UseChatResult {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(
    null,
  );
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeConversation =
    conversations.find((c) => c.id === activeConversationId) ?? null;

  const startNewChat = useCallback(() => {
    setActiveConversationId(null);
    setError(null);
  }, []);

  const selectConversation = useCallback((id: string) => {
    setActiveConversationId(id);
    setError(null);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const sendMessage = useCallback(
    async (content: string) => {
      const trimmed = content.trim();
      if (!trimmed || isSending) {
        return;
      }

      setError(null);
      setIsSending(true);

      const now = new Date().toISOString();
      const userMessage: ChatMessage = {
        id: createId('msg'),
        role: 'user',
        content: trimmed,
        createdAt: now,
      };

      const previousId = activeConversationId;
      const localId = previousId ?? createId('local');
      const isNewConversation = !previousId;

      if (isNewConversation) {
        const draft: Conversation = {
          id: localId,
          title: deriveTitle(trimmed),
          messages: [userMessage],
          updatedAt: now,
        };
        setConversations((prev) => [draft, ...prev]);
        setActiveConversationId(localId);
      } else {
        setConversations((prev) =>
          prev.map((conversation) =>
            conversation.id === localId
              ? {
                  ...conversation,
                  messages: [...conversation.messages, userMessage],
                  updatedAt: now,
                }
              : conversation,
          ),
        );
      }

      try {
        const response = await sendChatMessage({
          message: trimmed,
          conversationId: isNewConversation ? undefined : localId,
        });

        const assistantMessage: ChatMessage = {
          id: createId('msg'),
          role: 'assistant',
          content: response.message,
          createdAt: response.createdAt,
        };

        setConversations((prev) =>
          prev.map((conversation) => {
            if (conversation.id !== localId) {
              return conversation;
            }

            return {
              ...conversation,
              id: response.conversationId,
              messages: [...conversation.messages, assistantMessage],
              updatedAt: response.createdAt,
            };
          }),
        );

        setActiveConversationId(response.conversationId);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setIsSending(false);
      }
    },
    [activeConversationId, isSending],
  );

  return {
    conversations,
    activeConversationId,
    activeConversation,
    isSending,
    error,
    sendMessage,
    startNewChat,
    selectConversation,
    clearError,
  };
}
