import { useState } from 'react';
import { ChatContainer } from '../components/chat/ChatContainer';
import { ChatHeader } from '../components/chat/ChatHeader';
import { ChatInput } from '../components/chat/ChatInput';
import { WelcomeScreen } from '../components/chat/WelcomeScreen';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { Sidebar } from '../components/layout/Sidebar';
import { useChat } from '../hooks/useChat';

export function ChatPage() {
  const {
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
  } = useChat();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const hasMessages = (activeConversation?.messages.length ?? 0) > 0;

  return (
    <div className="flex h-full min-h-0 bg-[var(--color-surface)]">
      <Sidebar
        conversations={conversations}
        activeConversationId={activeConversationId}
        onNewChat={startNewChat}
        onSelectConversation={selectConversation}
        isLoading={isLoadingHistory}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <ChatHeader
          title={activeConversation?.title ?? 'New conversation'}
          onToggleSidebar={() => setSidebarOpen(true)}
        />

        <main className="flex min-h-0 flex-1 flex-col">
          {hasMessages && activeConversation ? (
            <ChatContainer
              messages={activeConversation.messages}
              isTyping={isSending}
              onRetry={(messageId) => {
                void retryMessage(activeConversation.id, messageId);
              }}
            />
          ) : isLoadingHistory ? (
            <div className="flex flex-1 items-center justify-center text-sm text-slate-500" role="status">
              Loading saved conversations…
            </div>
          ) : (
            <WelcomeScreen
              onSelectPrompt={(prompt) => {
                void sendMessage(prompt);
              }}
              disabled={isSending}
            />
          )}

          <div className="shrink-0 space-y-3 px-4 pb-5 pt-2">
            {error ? (
              <ErrorMessage message={error} onDismiss={clearError} />
            ) : null}
            <ChatInput onSend={sendMessage} disabled={isSending} />
            <p className="text-center text-[11px] text-slate-400">
              Enter to send · Shift + Enter for a new line · Chats are saved
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
