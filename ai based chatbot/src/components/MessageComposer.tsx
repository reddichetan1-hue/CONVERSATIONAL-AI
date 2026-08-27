import React, { useState, useRef, useEffect } from 'react';
import { Paperclip, Mic, ArrowUp, X, FileIcon, Loader2 } from 'lucide-react';
import { Attachment } from '../types/chat';

interface MessageComposerProps {
  onSend: (content: string, attachments: Attachment[]) => void;
  disabled?: boolean;
}

export const MessageComposer: React.FC<MessageComposerProps> = ({
  onSend,
  disabled = false,
}) => {
  const [input, setInput] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isListening, setIsListening] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  // Auto-expand textarea height based on content
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      // Limit maximum height to 180px
      const newHeight = Math.min(textarea.scrollHeight, 180);
      textarea.style.height = `${newHeight}px`;
    }
  }, [input]);

  // Check and setup Web Speech API
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onstart = () => {
        setIsListening(true);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      rec.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setInput((prev) => prev + (prev ? ' ' : '') + transcript);
        }
      };

      rec.onerror = (e: any) => {
        console.error('Speech recognition error:', e);
        setIsListening(false);
      };

      recognitionRef.current = rec;
    }
  }, []);

  const handleSend = () => {
    if ((!input.trim() && attachments.length === 0) || disabled) return;
    onSend(input, attachments);
    setInput('');
    setAttachments([]);
    // Reset height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();

      // For images, generate local dataUrl preview
      if (file.type.startsWith('image/')) {
        reader.onloadend = () => {
          const newAttachment: Attachment = {
            name: file.name,
            size: file.size,
            type: file.type,
            dataUrl: reader.result as string,
          };
          setAttachments((prev) => [...prev, newAttachment]);
        };
        reader.readAsDataURL(file);
      } else {
        // Other files
        const newAttachment: Attachment = {
          name: file.name,
          size: file.size,
          type: file.type,
        };
        setAttachments((prev) => [...prev, newAttachment]);
      }
    });

    // Reset file input value to allow selecting same file again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, idx) => idx !== index));
  };

  const toggleSpeech = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in this browser. Try Google Chrome or Edge.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      try {
        recognitionRef.current.start();
      } catch (error) {
        console.error('Speech start error:', error);
      }
    }
  };

  return (
    <div className="w-full flex flex-col glass-panel border border-white/20 dark:border-white/5 rounded-3xl shadow-xl px-4 py-3 relative transition-all duration-300">
      {/* File Previews */}
      {attachments.length > 0 && (
        <div className="flex flex-wrap gap-2.5 mb-3 pb-3 border-b border-slate-200/50 dark:border-slate-800/50 max-h-[140px] overflow-y-auto">
          {attachments.map((file, idx) => (
            <div
              key={idx}
              className="relative flex items-center space-x-2 pl-2 pr-8 py-1.5 rounded-xl
                bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200/30 dark:border-slate-700/30
                text-xs text-slate-700 dark:text-slate-200"
            >
              {file.type.startsWith('image/') && file.dataUrl ? (
                <img
                  src={file.dataUrl}
                  alt={file.name}
                  className="w-8 h-8 rounded-lg object-cover border border-white/10"
                />
              ) : (
                <div className="p-1 rounded bg-blue-500/10 dark:bg-blue-500/20 text-blue-500">
                  <FileIcon className="w-4 h-4" />
                </div>
              )}
              <div className="flex flex-col truncate max-w-[120px]">
                <span className="font-medium truncate">{file.name}</span>
                <span className="text-[10px] text-slate-400">
                  {(file.size / 1024).toFixed(1)} KB
                </span>
              </div>
              <button
                onClick={() => removeAttachment(idx)}
                className="absolute right-1 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-red-500 hover:bg-slate-200 dark:hover:bg-slate-700/50 transition-all cursor-pointer"
                title="Remove attachment"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Input area */}
      <div className="flex items-end space-x-2">
        {/* Attachment (Paperclip) */}
        <button
          onClick={handleFileClick}
          disabled={disabled}
          className="p-2.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100/50 dark:hover:bg-slate-800/50 transition-all disabled:opacity-50 cursor-pointer"
          title="Attach files"
        >
          <Paperclip className="w-5 h-5" />
        </button>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          multiple
          className="hidden"
        />

        {/* Text Area */}
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Message Flow AI..."
          rows={1}
          disabled={disabled}
          className="flex-grow resize-none max-h-[180px] py-2 px-1 text-sm bg-transparent
            text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500
            outline-none border-none focus:ring-0 leading-relaxed font-normal"
        />

        {/* Voice Input (Microphone) */}
        <button
          onClick={toggleSpeech}
          disabled={disabled}
          className={`p-2.5 rounded-xl transition-all disabled:opacity-50 cursor-pointer ${
            isListening
              ? 'bg-red-500/10 text-red-500 dark:bg-red-500/20 dark:text-red-400 animate-pulse'
              : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100/50 dark:hover:bg-slate-800/50'
          }`}
          title={isListening ? 'Stop listening' : 'Voice input'}
        >
          {isListening ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Mic className="w-5 h-5" />
          )}
        </button>

        {/* Send Button */}
        <button
          onClick={handleSend}
          disabled={(!input.trim() && attachments.length === 0) || disabled}
          className={`flex items-center justify-center w-9.5 h-9.5 rounded-full shadow-md
            transition-all duration-300 active:scale-[0.93] cursor-pointer ${
              (input.trim() || attachments.length > 0) && !disabled
                ? 'bg-gradient-to-tr from-blue-500 to-indigo-600 dark:from-blue-600 dark:to-indigo-700 text-white hover:shadow-blue-glow-hover hover:scale-[1.04]'
                : 'bg-slate-200/50 dark:bg-slate-800/50 text-slate-400 dark:text-slate-600 border border-white/5 cursor-not-allowed'
            }`}
          title="Send message"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
