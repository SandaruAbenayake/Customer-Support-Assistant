import { useCallback, useEffect, useRef, useState } from 'react';
import { getConversations, getErrorMessage, sendChatMessage } from '../services/api';
import type { ChatMessage, Conversation } from '../types/chat';
import { createId, deriveTitle } from '../utils/format';

function sortByRecent(conversations: Conversation[]): Conversation[] {
  return [...conversations].sort((left, right) =>
    right.updatedAt.localeCompare(left.updatedAt),
  );
}

interface UseChatResult {
  conversations: Conversation[];
  activeConversationId: string | null;
  activeConversation: Conversation | null;
  isSending: boolean;
  isLoadingHistory: boolean;
  error: string | null;
  sendMessage: (content: string) => Promise<boolean>;
  retryMessage: (conversationId: string, messageId: string) => Promise<boolean>;
  startNewChat: () => void;
  selectConversation: (id: string) => void;
  clearError: () => void;
}

export function useChat(): UseChatResult {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(
    null,
  );
  const [sendingConversationIds, setSendingConversationIds] = useState<string[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const sendingIdsRef = useRef(new Set<string>());
  const hasInteractedRef = useRef(false);
  const activeConversationIdRef = useRef<string | null>(null);

  const activeConversation =
    conversations.find((conversation) => conversation.id === activeConversationId) ??
    null;
  const isSending =
    activeConversationId !== null &&
    sendingConversationIds.includes(activeConversationId);

  useEffect(() => {
    let cancelled = false;

    getConversations()
      .then((savedConversations) => {
        if (cancelled) return;
        setConversations((current) => {
          const merged = new Map(
            savedConversations.map((conversation) => [conversation.id, conversation]),
          );
          current.forEach((conversation) => merged.set(conversation.id, conversation));
          return sortByRecent([...merged.values()]);
        });
        if (!hasInteractedRef.current) {
          const firstId = savedConversations[0]?.id ?? null;
          activeConversationIdRef.current = firstId;
          setActiveConversationId(firstId);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (!cancelled) setIsLoadingHistory(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const startNewChat = useCallback(() => {
    hasInteractedRef.current = true;
    activeConversationIdRef.current = null;
    setActiveConversationId(null);
    setError(null);
  }, []);

  const selectConversation = useCallback((id: string) => {
    hasInteractedRef.current = true;
    activeConversationIdRef.current = id;
    setActiveConversationId(id);
    setError(null);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const transmitMessage = useCallback(
    async (conversationId: string, userMessage: ChatMessage): Promise<boolean> => {
      if (sendingIdsRef.current.has(conversationId)) return false;

      sendingIdsRef.current.add(conversationId);
      setSendingConversationIds((current) => [...current, conversationId]);
      setError(null);

      try {
        const response = await sendChatMessage({
          message: userMessage.content,
          conversationId,
          messageId: userMessage.id,
        });

        const assistantMessage: ChatMessage = {
          id: createId('msg'),
          role: 'assistant',
          content: response.message,
          createdAt: response.createdAt,
          replyToMessageId: userMessage.id,
        };

        setConversations((current) =>
          sortByRecent(current.map((conversation) => {
            if (conversation.id !== conversationId) return conversation;
            const messages = conversation.messages
              .map((message) =>
                message.id === userMessage.id
                  ? { ...message, status: undefined }
                  : message,
              )
              .filter(
                (message) =>
                  !(
                    message.role === 'assistant' &&
                    message.replyToMessageId === userMessage.id
                  ),
              );
            return {
              ...conversation,
              messages: [...messages, assistantMessage],
              updatedAt: response.createdAt,
            };
          })),
        );
        return true;
      } catch (err) {
        setError(getErrorMessage(err));
        setConversations((current) =>
          sortByRecent(current.map((conversation) =>
            conversation.id !== conversationId
              ? conversation
              : {
                  ...conversation,
                  messages: conversation.messages.map((message) =>
                    message.id === userMessage.id
                      ? { ...message, status: 'failed' }
                      : message,
                  ),
                },
          )),
        );
        return false;
      } finally {
        sendingIdsRef.current.delete(conversationId);
        setSendingConversationIds((current) =>
          current.filter((id) => id !== conversationId),
        );
      }
    },
    [],
  );

  const sendMessage = useCallback(
    async (content: string): Promise<boolean> => {
      const trimmed = content.trim();
      if (!trimmed) return false;

      const now = new Date().toISOString();
      const userMessage: ChatMessage = {
        id: createId('msg'),
        role: 'user',
        content: trimmed,
        createdAt: now,
      };
      const currentConversationId = activeConversationIdRef.current;
      const isNewConversation = currentConversationId === null;
      const conversationId = currentConversationId ?? createId('conversation');

      if (sendingIdsRef.current.has(conversationId)) return false;
      hasInteractedRef.current = true;
      setError(null);

      if (isNewConversation) {
        activeConversationIdRef.current = conversationId;
        const draft: Conversation = {
          id: conversationId,
          title: deriveTitle(trimmed),
          messages: [userMessage],
          updatedAt: now,
        };
        setConversations((current) => [draft, ...current]);
        setActiveConversationId(conversationId);
      } else {
        setConversations((current) =>
          sortByRecent(current.map((conversation) =>
            conversation.id === conversationId
              ? {
                  ...conversation,
                  messages: [...conversation.messages, userMessage],
                  updatedAt: now,
                }
              : conversation,
          )),
        );
      }

      return transmitMessage(conversationId, userMessage);
    },
    [transmitMessage],
  );

  const retryMessage = useCallback(
    async (conversationId: string, messageId: string): Promise<boolean> => {
      const message = conversations
        .find((conversation) => conversation.id === conversationId)
        ?.messages.find((item) => item.id === messageId && item.status === 'failed');
      if (!message) return false;
      return transmitMessage(conversationId, message);
    },
    [conversations, transmitMessage],
  );

  return {
    conversations,
    activeConversationId,
    activeConversation,
    isSending,
    isLoadingHistory,
    error,
    sendMessage,
    retryMessage,
    startNewChat,
    selectConversation,
    clearError,
  };
}
