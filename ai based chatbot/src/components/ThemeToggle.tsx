import React from 'react';
import { Sun, Moon } from 'lucide-react';

interface ThemeToggleProps {
  theme: 'light' | 'dark';
  onChange: (theme: 'light' | 'dark') => void;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ theme, onChange }) => {
  return (
    <div className="relative flex items-center p-1 rounded-full glass-panel border border-white/10 dark:border-white/5 w-[80px] h-[38px] select-none shadow-sm">
      {/* Sliding Backdrop Highlight */}
      <div
        className={`absolute top-[3px] bottom-[3px] w-[34px] rounded-full bg-white/80 dark:bg-slate-800/80 shadow-md backdrop-blur-md transition-all duration-300 ease-out cursor-pointer ${
          theme === 'dark' ? 'left-[41px]' : 'left-[3px]'
        }`}
      />

      {/* Light Option */}
      <button
        onClick={() => onChange('light')}
        className={`relative z-10 flex items-center justify-center w-[34px] h-[30px] rounded-full transition-colors duration-300 cursor-pointer ${
          theme === 'light' ? 'text-amber-500' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-400'
        }`}
        aria-label="Switch to light mode"
      >
        <Sun className="w-4 h-4" />
      </button>

      {/* Dark Option */}
      <button
        onClick={() => onChange('dark')}
        className={`relative z-10 flex items-center justify-center w-[34px] h-[30px] rounded-full transition-colors duration-300 cursor-pointer ${
          theme === 'dark' ? 'text-blue-400' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-400'
        }`}
        aria-label="Switch to dark mode"
      >
        <Moon className="w-4 h-4" />
      </button>
    </div>
  );
};
