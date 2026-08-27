import React from 'react';
import { Lightbulb, Pen, BarChart3, GraduationCap } from 'lucide-react';
import { Suggestion } from '../types/chat';

interface SuggestionCardProps {
  suggestion: Suggestion;
  onClick: (prompt: string) => void;
}

export const SuggestionCard: React.FC<SuggestionCardProps> = ({
  suggestion,
  onClick,
}) => {
  // Map category to Lucide React icons
  const getIcon = () => {
    const iconClass = "w-5 h-5 transition-transform group-hover:scale-110 duration-300";
    switch (suggestion.category) {
      case 'ideas':
        return <Lightbulb className={`${iconClass} text-amber-500`} />;
      case 'write':
        return <Pen className={`${iconClass} text-emerald-500`} />;
      case 'analyze':
        return <BarChart3 className={`${iconClass} text-blue-500`} />;
      case 'learn':
        return <GraduationCap className={`${iconClass} text-violet-500`} />;
      default:
        return <Lightbulb className={`${iconClass} text-slate-500`} />;
    }
  };

  // Map category to custom colored soft shadow glows on hover
  const getGlowClass = () => {
    switch (suggestion.category) {
      case 'ideas':
        return 'hover:shadow-[0_0_20px_rgba(245,158,11,0.12)] hover:border-amber-500/20';
      case 'write':
        return 'hover:shadow-[0_0_20px_rgba(16,185,129,0.12)] hover:border-emerald-500/20';
      case 'analyze':
        return 'hover:shadow-[0_0_20px_rgba(59,130,246,0.12)] hover:border-blue-500/20';
      case 'learn':
        return 'hover:shadow-[0_0_20px_rgba(139,92,246,0.12)] hover:border-violet-500/20';
      default:
        return 'hover:shadow-blue-glow hover:border-blue-500/20';
    }
  };

  return (
    <button
      onClick={() => onClick(suggestion.prompt)}
      className={`group flex flex-col items-start p-5 rounded-2xl text-left
        glass-card border border-white/20 dark:border-white/5
        cursor-pointer transition-all duration-300 w-full active:scale-[0.98]
        ${getGlowClass()}`}
    >
      <div className="p-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-800/80 mb-4 border border-white/10 dark:border-slate-700/30">
        {getIcon()}
      </div>
      <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm mb-1">
        {suggestion.title}
      </h3>
      <p className="text-xs text-slate-500 dark:text-slate-400 font-normal leading-relaxed">
        {suggestion.subtitle}
      </p>
    </button>
  );
};
