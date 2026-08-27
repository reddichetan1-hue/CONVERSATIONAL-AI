import React from 'react';
import { Bot, User, FileIcon, Eye } from 'lucide-react';
import { Message, Attachment } from '../types/chat';

interface ChatMessageProps {
  message?: Message; // If undefined, we can render the typing simulator indicator
  isTyping?: boolean;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({
  message,
  isTyping = false,
}) => {
  const isAI = isTyping || (message && message.role === 'assistant');

  // Simple Markdown formatter to turn text into beautiful custom styled HTML elements
  const formatContent = (content: string) => {
    if (!content) return '';

    // Escape HTML tags to prevent XSS
    let html = content
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    // Code Blocks: ```lang\ncode\n```
    html = html.replace(
      /```(\w*)\n([\s\S]*?)\n```/g,
      (_, lang, code) => {
        return `<div class="my-3 relative group">
          <div class="absolute right-3 top-3 text-[10px] text-slate-400 font-mono select-none uppercase">${lang || 'code'}</div>
          <pre class="overflow-x-auto p-4 rounded-xl font-mono text-xs bg-slate-950/90 text-slate-100 border border-white/5 shadow-inner leading-relaxed"><code>${code.trim()}</code></pre>
        </div>`;
      }
    );

    // Inline Code: `code`
    html = html.replace(/`([^`]+)`/g, '<code class="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-xs font-mono font-medium text-blue-600 dark:text-blue-400">$1</code>');

    // Bold text: **text**
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong class="font-semibold text-slate-900 dark:text-slate-100">$1</strong>');

    // Bullet lists: * item or - item (must be at the start of a line or after a newline)
    html = html.replace(/(?:^|\n)[*\-]\s+([^\n]+)/g, '<li class="ml-4 list-disc text-sm text-slate-700 dark:text-slate-300 leading-relaxed">$1</li>');

    // Wrap grouped list items in <ul>
    html = html.replace(/(<li class="ml-4 list-disc[^>]*>[\s\S]+?<\/li>)/g, '<ul class="my-2 space-y-1">$1</ul>');
    // Clean up duplicate <ul> wrapper tags
    html = html.replace(/<\/ul>\s*<ul class="my-2 space-y-1">/g, '');

    // Numbered lists: 1. item
    html = html.replace(/(?:^|\n)(\d+)\.\s+([^\n]+)/g, '<li class="ml-4 list-decimal text-sm text-slate-700 dark:text-slate-300 leading-relaxed">$2</li>');
    html = html.replace(/(<li class="ml-4 list-decimal[^>]*>[\s\S]+?<\/li>)/g, '<ol class="my-2 space-y-1">$1</ol>');
    html = html.replace(/<\/ol>\s*<ol class="my-2 space-y-1">/g, '');

    // Paragraph splits
    const paragraphs = html.split('\n\n');
    return paragraphs
      .map((p) => {
        if (p.trim().startsWith('<div') || p.trim().startsWith('<ul') || p.trim().startsWith('<ol') || p.trim().startsWith('<li')) {
          return p;
        }
        return `<p class="leading-relaxed text-sm text-slate-700 dark:text-slate-300">${p.replace(/\n/g, '<br />')}</p>`;
      })
      .join('\n');
  };

  const renderAttachments = (attachments: Attachment[]) => {
    return (
      <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-slate-200/40 dark:border-slate-800/40">
        {attachments.map((file, idx) => (
          <div
            key={idx}
            className="flex items-center space-x-2 px-3 py-1.5 rounded-xl
              bg-white/40 dark:bg-slate-900/40 border border-white/20 dark:border-white/5
              text-xs text-slate-600 dark:text-slate-300 shadow-sm"
          >
            {file.type.startsWith('image/') && file.dataUrl ? (
              <div className="relative group/thumb w-8 h-8 rounded-lg overflow-hidden border border-white/20">
                <img src={file.dataUrl} alt={file.name} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover/thumb:opacity-100 transition-opacity">
                  <Eye className="w-3.5 h-3.5 text-white" />
                </div>
              </div>
            ) : (
              <div className="p-1 rounded bg-blue-500/10 dark:bg-blue-500/20 text-blue-500">
                <FileIcon className="w-3.5 h-3.5" />
              </div>
            )}
            <div className="flex flex-col truncate max-w-[120px]">
              <span className="font-medium truncate">{file.name}</span>
              <span className="text-[10px] text-slate-400 dark:text-slate-500">
                {(file.size / 1024).toFixed(1)} KB
              </span>
            </div>
          </div>
        ))}
      </div>
    );
  };

  // Format date readable
  const getReadableTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div
      className={`flex w-full items-start space-x-3 my-5 animate-slide-up ${
        isAI ? 'justify-start' : 'justify-end space-x-reverse'
      }`}
    >
      {/* Avatar Container */}
      <div
        className={`flex-shrink-0 flex items-center justify-center w-9 h-9 rounded-xl border shadow-sm transition-all duration-300 ${
          isAI
            ? 'bg-blue-500/10 border-blue-500/20 dark:bg-blue-500/20 dark:border-blue-500/30 text-blue-600 dark:text-blue-400'
            : 'bg-slate-200 border-slate-300 dark:bg-slate-800 dark:border-slate-700 text-slate-600 dark:text-slate-300'
        }`}
      >
        {isAI ? <Bot className="w-5 h-5" /> : <User className="w-5 h-5" />}
      </div>

      {/* Bubble Container */}
      <div className="flex flex-col max-w-[82%] sm:max-w-[70%]">
        <div
          className={`px-4.5 py-3 rounded-2xl border transition-all duration-300 ${
            isAI
              ? 'glass-panel text-slate-800 dark:text-slate-200 border-white/20 dark:border-white/5 shadow-glass-glow'
              : 'bg-gradient-to-br from-blue-600 to-indigo-700 dark:from-blue-600 dark:to-indigo-800 text-white border-transparent shadow-md'
          }`}
        >
          {isTyping ? (
            <div className="flex items-center space-x-1.5 py-2 px-1 select-none">
              <div
                className="w-2 h-2 bg-blue-500 dark:bg-blue-400 rounded-full animate-typing"
                style={{ animationDelay: '0ms' }}
              />
              <div
                className="w-2 h-2 bg-blue-500 dark:bg-blue-400 rounded-full animate-typing"
                style={{ animationDelay: '150ms' }}
              />
              <div
                className="w-2 h-2 bg-blue-500 dark:bg-blue-400 rounded-full animate-typing"
                style={{ animationDelay: '300ms' }}
              />
            </div>
          ) : (
            <div className="flex flex-col">
              {/* Message text */}
              <div
                className={`prose-custom text-sm font-normal break-words leading-relaxed ${
                  isAI ? 'text-slate-800 dark:text-slate-200' : 'text-white'
                }`}
                dangerouslySetInnerHTML={{ __html: formatContent(message?.content || '') }}
              />

              {/* Attachments */}
              {message?.attachments && message.attachments.length > 0 && renderAttachments(message.attachments)}
            </div>
          )}
        </div>

        {/* Timestamp */}
        {message && (
          <span
            className={`text-[10px] mt-1 text-slate-400 dark:text-slate-500 font-normal select-none px-1.5 ${
              isAI ? 'text-left' : 'text-right'
            }`}
          >
            {getReadableTime(message.timestamp)}
          </span>
        )}
      </div>
    </div>
  );
};
