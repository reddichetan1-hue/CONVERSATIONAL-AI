import React, { useState } from 'react';
import { X, Trash2, ShieldAlert, Monitor, Info, Sparkles } from 'lucide-react';
import { Settings } from '../types/chat';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: Settings;
  onSettingsChange: (settings: Settings) => void;
  onClearHistory: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSettingsChange,
  onClearHistory,
}) => {
  const [showConfirm, setShowConfirm] = useState(false);

  if (!isOpen) return null;

  const updateTheme = (theme: 'light' | 'dark') => {
    onSettingsChange({ ...settings, theme });
  };

  const updateFontSize = (fontSize: 'sm' | 'base' | 'lg') => {
    onSettingsChange({ ...settings, fontSize });
  };

  const handleClearTrigger = () => {
    if (settings.clearConfirm) {
      setShowConfirm(true);
    } else {
      onClearHistory();
      onClose();
    }
  };

  const handleConfirmedClear = () => {
    onClearHistory();
    setShowConfirm(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 select-none">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-md transition-opacity duration-300 animate-fade-in"
      />

      {/* Modal Content */}
      <div
        className="relative w-full max-w-[500px] rounded-3xl glass-panel border border-white/20 dark:border-white/5
          shadow-2xl overflow-hidden animate-slide-up z-10 flex flex-col max-h-[90vh]"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200/50 dark:border-slate-800/50">
          <div className="flex items-center space-x-2.5">
            <div className="p-1.5 rounded-lg bg-blue-500/10 dark:bg-blue-500/20 text-blue-500">
              <Sparkles className="w-4 h-4" />
            </div>
            <h2 className="text-lg font-bold text-slate-800 dark:text-white">Settings</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 transition-all cursor-pointer"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          {showConfirm ? (
            /* Confirm Clear History State */
            <div className="flex flex-col items-center text-center p-4 bg-red-500/5 dark:bg-red-500/10 rounded-2xl border border-red-500/20 animate-fade-in">
              <div className="p-3 rounded-full bg-red-500/10 text-red-500 mb-4 animate-bounce">
                <ShieldAlert className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-slate-800 dark:text-red-400 mb-2">Clear Conversation History?</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-[320px] mb-6 leading-relaxed">
                This action is permanent and will delete all saved conversations from your local storage history. You cannot undo this.
              </p>
              <div className="flex space-x-3 w-full justify-center">
                <button
                  onClick={() => setShowConfirm(false)}
                  className="px-5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-200/50 dark:bg-slate-800/50 hover:bg-slate-200 dark:hover:bg-slate-800 transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmedClear}
                  className="px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-red-500 hover:bg-red-600 shadow-md hover:shadow-red-500/20 transition-all cursor-pointer"
                >
                  Clear History
                </button>
              </div>
            </div>
          ) : (
            /* Standard Settings Settings */
            <>
              {/* Theme Preferences */}
              <div className="flex flex-col space-y-2">
                <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  Appearance
                </label>
                <div className="grid grid-cols-2 gap-3 p-1 rounded-2xl bg-slate-200/50 dark:bg-slate-900/50 border border-slate-200/30 dark:border-slate-800/30">
                  <button
                    onClick={() => updateTheme('light')}
                    className={`py-2 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                      settings.theme === 'light'
                        ? 'bg-white text-slate-800 shadow-sm'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                    }`}
                  >
                    Light
                  </button>
                  <button
                    onClick={() => updateTheme('dark')}
                    className={`py-2 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                      settings.theme === 'dark'
                        ? 'bg-slate-800 text-white shadow-sm'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                    }`}
                  >
                    Dark
                  </button>
                </div>
              </div>

              {/* Font Size Preferences */}
              <div className="flex flex-col space-y-2">
                <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  Text Size
                </label>
                <div className="grid grid-cols-3 gap-2.5 p-1 rounded-2xl bg-slate-200/50 dark:bg-slate-900/50 border border-slate-200/30 dark:border-slate-800/30">
                  {(['sm', 'base', 'lg'] as const).map((size) => (
                    <button
                      key={size}
                      onClick={() => updateFontSize(size)}
                      className={`py-2 rounded-xl text-xs font-semibold capitalize transition-all cursor-pointer ${
                        settings.fontSize === size
                          ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-white shadow-sm'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                      }`}
                    >
                      {size === 'sm' ? 'Small' : size === 'base' ? 'Normal' : 'Large'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Maintenance Options */}
              <div className="flex flex-col space-y-2.5">
                <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  Data Management
                </label>
                <div className="flex items-center justify-between p-4 rounded-2xl bg-white/30 dark:bg-slate-900/20 border border-slate-200/40 dark:border-slate-800/30">
                  <div className="flex flex-col pr-4">
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                      Clear chat history
                    </span>
                    <span className="text-[11px] text-slate-400 dark:text-slate-500 font-normal">
                      Remove all conversations from localStorage
                    </span>
                  </div>
                  <button
                    onClick={handleClearTrigger}
                    className="flex items-center space-x-2 px-3 py-2 rounded-xl border border-red-500/20 text-red-500 hover:bg-red-500/10 transition-all text-xs font-medium cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Clear All</span>
                  </button>
                </div>
              </div>

              {/* About Block */}
              <div className="flex flex-col space-y-2.5">
                <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  About Flow AI
                </label>
                <div className="p-4 rounded-2xl bg-white/20 dark:bg-slate-900/10 border border-slate-200/40 dark:border-slate-800/30 text-xs text-slate-500 dark:text-slate-400 space-y-2 leading-relaxed font-normal">
                  <div className="flex items-center space-x-2 text-slate-800 dark:text-slate-200 font-semibold mb-1">
                    <Info className="w-4 h-4 text-blue-500" />
                    <span>Version 1.0.0 (Stable Release)</span>
                  </div>
                  <p>
                    Flow AI is a premium glassmorphism AI chatbot UI built on React, TypeScript, and Tailwind CSS.
                  </p>
                  <p>
                    Featuring local persistence history, fully functioning dark & light capsule themes, voice speech dictation support, document file previews, and a scalable API handler layer.
                  </p>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
