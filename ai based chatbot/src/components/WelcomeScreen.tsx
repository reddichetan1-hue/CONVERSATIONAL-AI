import React from 'react';
import { SuggestionCard } from './SuggestionCard';
import { Suggestion } from '../types/chat';

interface WelcomeScreenProps {
  onSuggestionClick: (prompt: string) => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onSuggestionClick,
}) => {
  // Configured default interactive suggestions
  const suggestions: Suggestion[] = [
    {
      id: '1',
      category: 'ideas',
      title: 'Generate ideas',
      subtitle: 'Brainstorm marketing campaign concepts',
      prompt: 'Brainstorm marketing campaign concepts for a new product launch.',
    },
    {
      id: '2',
      category: 'write',
      title: 'Write something',
      subtitle: 'Draft a compelling email to a client',
      prompt: 'Draft a compelling email to a client explaining our new design changes.',
    },
    {
      id: '3',
      category: 'analyze',
      title: 'Analyze data',
      subtitle: 'Summarize key insights from your dataset',
      prompt: 'Summarize key insights from your dataset. What should we look out for?',
    },
    {
      id: '4',
      category: 'learn',
      title: 'Learn something new',
      subtitle: 'Explain machine learning fundamentals',
      prompt: 'Explain machine learning fundamentals in simple terms for a beginner.',
    },
  ];

  return (
    <div className="flex flex-col items-center justify-center flex-grow px-4 max-w-[850px] w-full mx-auto select-none text-center">
      {/* Visual background ambient glow inside welcome screen */}
      <div className="absolute top-[25%] left-1/2 -translate-x-1/2 w-[350px] h-[350px] rounded-full bg-blue-400/10 dark:bg-blue-600/5 blur-[80px] -z-10 animate-pulse-slow" />

      {/* Greeting Title */}
      <h1 className="text-3xl sm:text-4.5xl font-extrabold tracking-tight mb-3
        bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900
        dark:from-white dark:via-indigo-200 dark:to-white
        bg-clip-text text-transparent select-none">
        How can I help you today?
      </h1>
      
      <p className="text-sm font-normal text-slate-400 dark:text-slate-500 mb-10 max-w-[480px]">
        Select a preset flow below or type in the composer to start a conversations with Flow AI.
      </p>

      {/* Suggestions Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
        {suggestions.map((sug) => (
          <SuggestionCard
            key={sug.id}
            suggestion={sug}
            onClick={onSuggestionClick}
          />
        ))}
      </div>
    </div>
  );
};
