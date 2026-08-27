import React from 'react';
import { X, Settings, Wind } from 'lucide-react';
import { NewChatButton } from './NewChatButton';
import { ChatHistory } from './ChatHistory';
import { Conversation } from '../types/chat';

interface MobileSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  conversations: Conversation[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string, e: React.MouseEvent) => void;
  onNewChat: () => void;
  onOpenSettings: () => void;
}

export const MobileSidebar: React.FC<MobileSidebarProps> = ({
  isOpen,
  onClose,
  conversations,
  selectedId,
  onSelect,
  onDelete,
  onNewChat,
  onOpenSettings,
}) => {
  if (!isOpen) return null;

  return (
    <div className="md:hidden fixed inset-0 z-50 flex select-none">
      {/* Dark Blur Overlay */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity duration-300 animate-fade-in"
      />

      {/* Drawer Slide-out Panel */}
      <div
        className="relative flex flex-col w-[290px] max-w-[85vw] h-full bg-slate-50/90 dark:bg-slate-950/90 backdrop-blur-xl border-r border-white/20 dark:border-white/5 shadow-2xl z-10 animate-slide-right"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 p-2 rounded-xl text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 transition-all cursor-pointer"
          title="Close menu"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Branding header */}
        <div className="flex items-center space-x-3 px-6 py-6 border-b border-slate-200/30 dark:border-slate-800/30">
          <div className="flex items-center justify-center w-8.5 h-8.5 rounded-xl bg-gradient-to-tr from-blue-500 to-indigo-600 shadow-md">
            <Wind className="w-4.5 h-4.5 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-sm tracking-tight text-slate-800 dark:text-white">
              Flow AI
            </span>
            <span className="text-[9px] font-semibold tracking-wider uppercase text-blue-500/80">
              Mobile Hub
            </span>
          </div>
        </div>

        {/* New Chat Button Area */}
        <div className="px-4 py-4">
          <NewChatButton
            onClick={() => {
              onNewChat();
              onClose();
            }}
          />
        </div>

        {/* Past History Area */}
        <div className="flex-grow flex flex-col overflow-hidden px-3">
          <ChatHistory
            conversations={conversations}
            selectedId={selectedId}
            onSelect={(id) => {
              onSelect(id);
              onClose();
            }}
            onDelete={onDelete}
          />
        </div>

        {/* User profile bottom section */}
        <div className="p-4 border-t border-slate-200/50 dark:border-slate-800/50 bg-white/20 dark:bg-slate-950/20 backdrop-blur-xs select-none">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3 min-w-0">
              <div className="w-9 h-9 rounded-xl overflow-hidden border border-white/40 shadow-inner flex-shrink-0 bg-gradient-to-tr from-amber-400 to-pink-500">
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100"
                  alt="User Avatar"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">
                  Alex Carter
                </span>
                <span className="text-[10px] text-slate-400 dark:text-slate-500 truncate">
                  alex@flowai.design
                </span>
              </div>
            </div>

            <button
              onClick={() => {
                onOpenSettings();
                onClose();
              }}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 transition-all cursor-pointer"
              title="Settings"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
