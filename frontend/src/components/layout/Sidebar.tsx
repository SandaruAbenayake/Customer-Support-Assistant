import {
  MessageSquarePlus,
  MessagesSquare,
  Settings,
  X,
} from 'lucide-react';
import type { Conversation } from '../../types/chat';

interface SidebarProps {
  conversations: Conversation[];
  activeConversationId: string | null;
  onNewChat: () => void;
  onSelectConversation: (id: string) => void;
  isLoading?: boolean;
  open?: boolean;
  onClose?: () => void;
}

export function Sidebar({
  conversations,
  activeConversationId,
  onNewChat,
  onSelectConversation,
  isLoading = false,
  open = true,
  onClose,
}: SidebarProps) {
  return (
    <>
      <div
        className={`fixed inset-0 z-30 bg-slate-900/40 transition lg:hidden ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={onClose}
        aria-hidden={!open}
      />

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-[var(--color-border)] bg-slate-950 text-slate-100 transition-transform lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-14 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-600">
              <MessagesSquare className="h-4 w-4" aria-hidden />
            </div>
            <div>
              <p className="text-sm font-semibold tracking-tight">SupportAI</p>
              <p className="text-[11px] text-slate-400">Customer Assistant</p>
            </div>
          </div>
          {onClose ? (
            <button
              type="button"
              onClick={onClose}
              className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800 lg:hidden"
              aria-label="Close sidebar"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>

        <div className="px-3 pb-3">
          <button
            type="button"
            onClick={() => {
              onNewChat();
              onClose?.();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-3 py-2.5 text-sm font-medium text-white transition hover:bg-teal-500"
          >
            <MessageSquarePlus className="h-4 w-4" />
            New Chat
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-2 pb-4">
          <p className="mb-2 px-2 text-[11px] font-medium uppercase tracking-wider text-slate-500">
            Saved chats
          </p>
          {isLoading ? (
            <p className="px-2 text-xs text-slate-500">Loading conversations…</p>
          ) : conversations.length === 0 ? (
            <p className="px-2 text-xs text-slate-500">
              No saved chats yet. Start a new chat to begin.
            </p>
          ) : (
            <ul className="space-y-1">
              {conversations.map((conversation) => {
                const isActive = conversation.id === activeConversationId;
                return (
                  <li key={conversation.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectConversation(conversation.id);
                        onClose?.();
                      }}
                      className={`w-full truncate rounded-lg px-3 py-2 text-left text-sm transition ${
                        isActive
                          ? 'bg-slate-800 text-white'
                          : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                      }`}
                      title={conversation.title}
                    >
                      {conversation.title}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <nav className="border-t border-slate-800 p-3">
          <button
            type="button"
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-400 hover:bg-slate-900 hover:text-slate-200"
            disabled
            title="Coming soon"
          >
            <Settings className="h-4 w-4" />
            Settings
          </button>
        </nav>
      </aside>
    </>
  );
}
