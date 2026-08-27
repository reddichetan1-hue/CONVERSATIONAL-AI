import React from 'react';
import { MessageSquare, Trash2 } from 'lucide-react';
import { Conversation } from '../types/chat';

interface ChatHistoryProps {
  conversations: Conversation[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string, e: React.MouseEvent) => void;
}

export const ChatHistory: React.FC<ChatHistoryProps> = ({
  conversations,
  selectedId,
  onSelect,
  onDelete,
}) => {
  // Date boundary calculations
  const getGroupedConversations = () => {
    const today: Conversation[] = [];
    const yesterday: Conversation[] = [];
    const previous7Days: Conversation[] = [];
    const older: Conversation[] = [];

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const startOfYesterday = startOfToday - 24 * 60 * 60 * 1000;
    const startOf7DaysAgo = startOfToday - 7 * 24 * 60 * 60 * 1000;

    conversations.forEach((conv) => {
      const time = conv.updatedAt;
      if (time >= startOfToday) {
        today.push(conv);
      } else if (time >= startOfYesterday) {
        yesterday.push(conv);
      } else if (time >= startOf7DaysAgo) {
        previous7Days.push(conv);
      } else {
        older.push(conv);
      }
    });

    // Sort each group by last updated time (descending)
    const sorter = (a: Conversation, b: Conversation) => b.updatedAt - a.updatedAt;
    
    return [
      { title: 'Today', items: today.sort(sorter) },
      { title: 'Yesterday', items: yesterday.sort(sorter) },
      { title: 'Previous 7 Days', items: previous7Days.sort(sorter) },
      { title: 'Older', items: older.sort(sorter) },
    ].filter(group => group.items.length > 0);
  };

  const grouped = getGroupedConversations();

  if (conversations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-48 px-4 text-center">
        <p className="text-xs font-normal text-slate-400 dark:text-slate-500">No chat history yet</p>
      </div>
    );
  }

  return (
    <div className="flex-grow overflow-y-auto px-1 space-y-5 select-none">
      {grouped.map((group) => (
        <div key={group.title} className="flex flex-col space-y-1">
          {/* Group Title Header */}
          <h4 className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 dark:text-slate-500 px-3 mb-1.5">
            {group.title}
          </h4>

          {/* Group Items */}
          {group.items.map((conv) => {
            const isSelected = conv.id === selectedId;
            return (
              <div
                key={conv.id}
                onClick={() => onSelect(conv.id)}
                className={`group relative flex items-center justify-between px-3 py-2.5 rounded-xl
                  cursor-pointer transition-all duration-200 select-none ${
                    isSelected
                      ? 'bg-blue-500/10 dark:bg-blue-500/15 border-l-2 border-blue-500 text-blue-600 dark:text-blue-400'
                      : 'hover:bg-slate-200/50 dark:hover:bg-slate-800/40 text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
              >
                <div className="flex items-center space-x-2.5 min-w-0 pr-6">
                  <MessageSquare className={`w-4 h-4 flex-shrink-0 ${
                    isSelected ? 'text-blue-500' : 'text-slate-400 dark:text-slate-500'
                  }`} />
                  <span className="text-sm font-medium truncate select-none">
                    {conv.title || 'Untitled Conversation'}
                  </span>
                </div>

                {/* Delete button, visible on hover */}
                <button
                  onClick={(e) => onDelete(conv.id, e)}
                  className="absolute right-2 p-1.5 rounded-lg opacity-0 group-hover:opacity-100
                    hover:bg-red-500/10 hover:text-red-500 dark:hover:bg-red-500/20 text-slate-400
                    transition-all duration-200 cursor-pointer"
                  title="Delete conversation"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};
