import React from 'react';
import { Settings, Wind } from 'lucide-react';
import { NewChatButton } from './NewChatButton';
import { ChatHistory } from './ChatHistory';
import { Conversation } from '../types/chat';

interface SidebarProps {
  conversations: Conversation[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string, e: React.MouseEvent) => void;
  onNewChat: () => void;
  onOpenSettings: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  conversations,
  selectedId,
  onSelect,
  onDelete,
  onNewChat,
  onOpenSettings,
}) => {
  return (
    <aside className="hidden md:flex flex-col w-[320px] h-full glass-panel border-r border-white/20 dark:border-white/5 shadow-lg select-none">
      {/* Sidebar Header / Branding */}
      <div className="flex items-center space-x-3 px-6 py-6 select-none">
        {/* Futuristic Flow AI Logo */}
        <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-500 to-indigo-600 shadow-md">
          <Wind className="w-5 h-5 text-white animate-pulse-slow" />
          <div className="absolute -inset-0.5 bg-gradient-to-tr from-blue-500 to-indigo-600 rounded-xl blur-sm opacity-35 -z-10" />
        </div>
        <div className="flex flex-col">
          <span className="font-extrabold text-base tracking-tight bg-gradient-to-r from-slate-900 to-indigo-950 dark:from-white dark:to-indigo-200 bg-clip-text text-transparent">
            Flow AI
          </span>
          <span className="text-[10px] font-semibold tracking-widest uppercase text-blue-500/80">
            Intelligent Hub
          </span>
        </div>
      </div>

      {/* New Chat Button Area */}
      <div className="px-4 mb-6">
        <NewChatButton onClick={onNewChat} />
      </div>

      {/* Past History Area */}
      <div className="flex-grow flex flex-col overflow-hidden px-3">
        <ChatHistory
          conversations={conversations}
          selectedId={selectedId}
          onSelect={onSelect}
          onDelete={onDelete}
        />
      </div>

      {/* Bottom User Profile Section */}
      <div className="p-4 border-t border-slate-200/50 dark:border-slate-800/50 bg-white/20 dark:bg-slate-950/20 backdrop-blur-xs select-none">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3 min-w-0">
            {/* User Profile Avatar */}
            <div className="relative w-9 h-9 rounded-xl overflow-hidden border border-white/40 shadow-inner flex-shrink-0 bg-gradient-to-tr from-amber-400 to-pink-500">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100"
                alt="User Avatar"
                className="w-full h-full object-cover"
                onError={(e) => {
                  // Fallback in case unsplash fails
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            </div>
            <div className="flex flex-col min-w-0 select-none">
              <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">
                Alex Carter
              </span>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium truncate">
                alex@flowai.design
              </span>
            </div>
          </div>

          {/* Settings Trigger Icon */}
          <button
            onClick={onOpenSettings}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 transition-all cursor-pointer"
            title="Settings"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>
    </aside>
  );
};
