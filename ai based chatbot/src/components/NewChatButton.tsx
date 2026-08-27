import React from 'react';
import { SquarePen } from 'lucide-react';

interface NewChatButtonProps {
  onClick: () => void;
}

export const NewChatButton: React.FC<NewChatButtonProps> = ({ onClick }) => {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center justify-between px-4 py-3.5 rounded-2xl
        glass-card border border-white/20 dark:border-white/10
        text-slate-800 dark:text-slate-200 font-medium text-sm
        hover:shadow-blue-glow hover:scale-[1.01] active:scale-[0.99]
        transition-all duration-300 group cursor-pointer"
    >
      <span>New chat</span>
      <SquarePen className="w-4 h-4 text-slate-500 dark:text-slate-400 group-hover:text-blue-500 transition-colors" />
    </button>
  );
};
