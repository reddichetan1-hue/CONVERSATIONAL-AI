import React, { useState, useEffect, useRef } from 'react';
import { Menu, Wind, Trash2 } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { MobileSidebar } from './components/MobileSidebar';
import { ThemeToggle } from './components/ThemeToggle';
import { WelcomeScreen } from './components/WelcomeScreen';
import { ChatMessage } from './components/ChatMessage';
import { MessageComposer } from './components/MessageComposer';
import { SettingsModal } from './components/SettingsModal';
import { Conversation, Message, Settings, Attachment } from './types/chat';
import { AIService } from './services/ai';

// Default mock conversations to pre-populate local history as requested
const getDefaultMockConversations = (): Conversation[] => {
  const now = new Date().getTime();
  const oneDay = 24 * 60 * 60 * 1000;

  return [
    {
      id: 'mock-1',
      title: 'Creative Writing Prompts',
      createdAt: now - 3 * 60 * 60 * 1000, // Today
      updatedAt: now - 3 * 60 * 60 * 1000,
      messages: [
        {
          id: 'm1-1',
          role: 'user',
          content: 'Generate three creative writing prompts for a sci-fi story set in a flooded metropolis.',
          timestamp: now - 3 * 60 * 60 * 1000 - 60000,
        },
        {
          id: 'm1-2',
          role: 'assistant',
          content: `Here are three creative sci-fi writing prompts set in a flooded city:

* **The Deep Siphon**: In a flooded Neo-Paris, a deep-sea salvager discovers that the submerged lower levels are not abandoned, but powered by a massive, glowing quantum engine.
* **The Rust Archivist**: A librarian travels by raft between the remaining skyscraper peaks, attempting to digitize dissolving paper logs before a tech corporation wipes the planetary history.
* **Whispers in the Current**: A marine biologist discovers that the bio-luminescent coral growing on skyscraper steel beams is transmitting complex binary code.`,
          timestamp: now - 3 * 60 * 60 * 1000,
        },
      ],
    },
    {
      id: 'mock-2',
      title: 'UX Research Plan',
      createdAt: now - 5 * 60 * 60 * 1000, // Today
      updatedAt: now - 5 * 60 * 60 * 1000,
      messages: [
        {
          id: 'm2-1',
          role: 'user',
          content: 'Outline a UX research plan for a productivity application.',
          timestamp: now - 5 * 60 * 60 * 1000 - 60000,
        },
        {
          id: 'm2-2',
          role: 'assistant',
          content: `### 📋 UX Research Plan Outline

* **Research Objectives**: Identify user pain points in daily scheduling, evaluate calendar layouts, and test flow completion rates.
* **Methodology**: 5 moderated user interviews, unmoderated remote testing via Figma prototype links, and analytics reviews.
* **Timeline**: 2 weeks for recruiting & interviewing, 1 week for synthesis & action items.`,
          timestamp: now - 5 * 60 * 60 * 1000,
        },
      ],
    },
    {
      id: 'mock-3',
      title: 'API Integration Guide',
      createdAt: now - 1.2 * oneDay, // Yesterday
      updatedAt: now - 1.2 * oneDay,
      messages: [
        {
          id: 'm3-1',
          role: 'user',
          content: 'Write a quick fetch API guide for React.',
          timestamp: now - 1.2 * oneDay - 60000,
        },
        {
          id: 'm3-2',
          role: 'assistant',
          content: `Here is a standard React useEffect integration to fetch API data:

\`\`\`typescript
import { useState, useEffect } from 'react';

export default function UserList() {
  const [users, setUsers] = useState([]);
  
  useEffect(() => {
    fetch('https://api.example.com/users')
      .then(res => res.json())
      .then(data => setUsers(data))
      .catch(err => console.error(err));
  }, []);

  return (
    <ul>
      {users.map(u => <li key={u.id}>{u.name}</li>)}
    </ul>
  );
}
\`\`\``,
          timestamp: now - 1.2 * oneDay,
        },
      ],
    },
    {
      id: 'mock-4',
      title: 'Data Analysis Script',
      createdAt: now - 1.5 * oneDay, // Yesterday
      updatedAt: now - 1.5 * oneDay,
      messages: [
        {
          id: 'm4-1',
          role: 'user',
          content: 'Provide a quick Python script to read a CSV file.',
          timestamp: now - 1.5 * oneDay - 60000,
        },
        {
          id: 'm4-2',
          role: 'assistant',
          content: `Here is how to read and filter a CSV file in Python using the \`pandas\` library:

\`\`\`python
import pandas as pd

# Read CSV dataset
df = pd.read_csv('sales_data.csv')

# Display first five rows
print("Dataset Head:")
print(df.head())

# Summarize essential stats
print("\\nRevenue Summary:")
print(df['revenue'].describe())
\`\`\``,
          timestamp: now - 1.5 * oneDay,
        },
      ],
    },
    {
      id: 'mock-5',
      title: 'UI Component Design',
      createdAt: now - 4 * oneDay, // Previous 7 days
      updatedAt: now - 4 * oneDay,
      messages: [
        {
          id: 'm5-1',
          role: 'user',
          content: 'Explain glassmorphism parameters in CSS.',
          timestamp: now - 4 * oneDay - 60000,
        },
        {
          id: 'm5-2',
          role: 'assistant',
          content: `Glassmorphism relies on the following key CSS properties:

1. **Transparency**: Semi-transparent background colors (e.g. \`rgba(255, 255, 255, 0.4)\`).
2. **Blurring**: Applying \`backdrop-filter: blur(12px)\` to blur the contents behind the element.
3. **Inner Border**: A thin, semi-transparent border mimicking structural glass sheets (e.g. \`1px solid rgba(255, 255, 255, 0.2)\`).
4. **Soft Drop Shadow**: Creating elevation depth.`,
          timestamp: now - 4 * oneDay,
        },
      ],
    },
    {
      id: 'mock-6',
      title: 'Market Trends Report',
      createdAt: now - 6 * oneDay, // Previous 7 days
      updatedAt: now - 6 * oneDay,
      messages: [
        {
          id: 'm6-1',
          role: 'user',
          content: 'What are current SaaS web design trends?',
          timestamp: now - 6 * oneDay - 60000,
        },
        {
          id: 'm6-2',
          role: 'assistant',
          content: `Current premium SaaS design trends focus on:

* **Glassmorphic Panels**: Layered frosted glass panels floating over ambient colored gradients.
* **Sleek Theme Toggles**: Transitioning smoothly between curated light modes and soft charcoal dark modes.
* **Micro-interactions**: Tiny, fluid UI transitions on buttons and text field focus parameters to elevate brand identity.`,
          timestamp: now - 6 * oneDay,
        },
      ],
    },
  ];
};

export default function App() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [settings, setSettings] = useState<Settings>({
    theme: 'dark',
    clearConfirm: true,
    voiceLanguage: 'en-US',
    fontSize: 'base',
  });

  const chatEndRef = useRef<HTMLDivElement>(null);

  // 1. Initial Load: Settings and History
  useEffect(() => {
    // Read Settings
    const savedSettings = localStorage.getItem('flow_ai_settings');
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        setSettings(parsed);
        applyTheme(parsed.theme);
      } catch (e) {
        console.error(e);
      }
    } else {
      applyTheme('dark'); // Default
    }

    // Read Chat History (pre-populate if empty)
    const savedChats = localStorage.getItem('flow_ai_conversations');
    if (savedChats) {
      try {
        const parsed = JSON.parse(savedChats) as Conversation[];
        setConversations(parsed);
      } catch (e) {
        console.error(e);
      }
    } else {
      const mockHistory = getDefaultMockConversations();
      setConversations(mockHistory);
      localStorage.setItem('flow_ai_conversations', JSON.stringify(mockHistory));
    }
  }, []);

  // 2. Theme Application Helper
  const applyTheme = (theme: 'light' | 'dark') => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  };

  const handleSettingsChange = (newSettings: Settings) => {
    setSettings(newSettings);
    applyTheme(newSettings.theme);
    localStorage.setItem('flow_ai_settings', JSON.stringify(newSettings));
  };

  // 3. Scroll to Bottom when messages load or during typing
  const scrollToBottom = (behavior: 'smooth' | 'auto' = 'smooth') => {
    setTimeout(() => {
      chatEndRef.current?.scrollIntoView({ behavior });
    }, 50);
  };

  useEffect(() => {
    scrollToBottom('smooth');
  }, [selectedId, isTyping]);

  const activeConversation = conversations.find((c) => c.id === selectedId);

  // 4. Send Message Logic
  const handleSendMessage = async (content: string, attachments: Attachment[]) => {
    const userMessage: Message = {
      id: Math.random().toString(36).substring(7),
      role: 'user',
      content,
      timestamp: new Date().getTime(),
      attachments: attachments.length > 0 ? attachments : undefined,
    };

    let updatedConvs = [...conversations];
    let currentConvId = selectedId;

    if (!currentConvId) {
      // Create a new conversation if none is active
      const title = content.length > 25 ? `${content.substring(0, 25).trim()}...` : content;
      const newConv: Conversation = {
        id: Math.random().toString(36).substring(7),
        title,
        messages: [userMessage],
        createdAt: new Date().getTime(),
        updatedAt: new Date().getTime(),
      };
      updatedConvs.unshift(newConv);
      currentConvId = newConv.id;
      setSelectedId(newConv.id);
    } else {
      // Append to active conversation
      updatedConvs = conversations.map((conv) => {
        if (conv.id === currentConvId) {
          const updatedMsgs = [...conv.messages, userMessage];
          // Update title if it was an empty/untitled conversation
          const updatedTitle =
            conv.messages.length === 0
              ? content.length > 25
                ? `${content.substring(0, 25).trim()}...`
                : content
              : conv.title;

          return {
            ...conv,
            title: updatedTitle,
            messages: updatedMsgs,
            updatedAt: new Date().getTime(),
          };
        }
        return conv;
      });
    }

    setConversations(updatedConvs);
    localStorage.setItem('flow_ai_conversations', JSON.stringify(updatedConvs));
    scrollToBottom('smooth');

    // Trigger AI response loading
    setIsTyping(true);

    try {
      const chatHistoryForAPI =
        updatedConvs.find((c) => c.id === currentConvId)?.messages || [];

      // Send chat context to AIService
      const replyText = await AIService.sendMessage(content, chatHistoryForAPI);

      const aiMessage: Message = {
        id: Math.random().toString(36).substring(7),
        role: 'assistant',
        content: replyText,
        timestamp: new Date().getTime(),
      };

      // Append assistant reply to conversation
      const finalConvs = updatedConvs.map((conv) => {
        if (conv.id === currentConvId) {
          return {
            ...conv,
            messages: [...conv.messages, aiMessage],
            updatedAt: new Date().getTime(),
          };
        }
        return conv;
      });

      setConversations(finalConvs);
      localStorage.setItem('flow_ai_conversations', JSON.stringify(finalConvs));
    } catch (err: any) {
      const errorMessage: Message = {
        id: Math.random().toString(36).substring(7),
        role: 'assistant',
        content: `⚠️ **AI Service Error**: ${err?.message || 'Failed to generate a reply. Please verify your internet connection or API settings.'}`,
        timestamp: new Date().getTime(),
      };

      const finalConvsWithError = updatedConvs.map((conv) => {
        if (conv.id === currentConvId) {
          return {
            ...conv,
            messages: [...conv.messages, errorMessage],
            updatedAt: new Date().getTime(),
          };
        }
        return conv;
      });

      setConversations(finalConvsWithError);
      localStorage.setItem('flow_ai_conversations', JSON.stringify(finalConvsWithError));
    } finally {
      setIsTyping(false);
      scrollToBottom('smooth');
    }
  };

  // 5. Navigation & Management Actions
  const handleStartNewChat = () => {
    setSelectedId(null);
  };

  const handleDeleteConversation = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = conversations.filter((c) => c.id !== id);
    setConversations(updated);
    localStorage.setItem('flow_ai_conversations', JSON.stringify(updated));

    if (selectedId === id) {
      setSelectedId(null);
    }
  };

  const handleClearAllHistory = () => {
    setConversations([]);
    localStorage.removeItem('flow_ai_conversations');
    setSelectedId(null);
  };

  const getFontSizeClass = () => {
    switch (settings.fontSize) {
      case 'sm':
        return 'text-xs';
      case 'lg':
        return 'text-base';
      default:
        return 'text-sm';
    }
  };

  return (
    <div className="flex h-full w-full bg-slate-50 dark:bg-slate-950 transition-colors duration-300 relative overflow-hidden font-outfit">
      
      {/* Background visual shapes (glow spots to highlight glassmorphic panels) */}
      <div className="absolute top-[10%] left-[5%] w-[400px] h-[400px] rounded-full bg-blue-500/10 dark:bg-blue-600/5 blur-[100px] pointer-events-none select-none -z-10" />
      <div className="absolute bottom-[10%] right-[10%] w-[350px] h-[350px] rounded-full bg-indigo-500/10 dark:bg-indigo-600/5 blur-[100px] pointer-events-none select-none -z-10" />

      {/* Desktop Persistent Sidebar */}
      <Sidebar
        conversations={conversations}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onDelete={handleDeleteConversation}
        onNewChat={handleStartNewChat}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      {/* Mobile Drawer Sidebar */}
      <MobileSidebar
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        conversations={conversations}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onDelete={handleDeleteConversation}
        onNewChat={handleStartNewChat}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      {/* Main Chat Workspace */}
      <main className="flex-grow flex flex-col h-full overflow-hidden relative">
        
        {/* Top bar header */}
        <header className="flex items-center justify-between px-6 py-4.5 border-b border-slate-200/40 dark:border-slate-800/40 backdrop-blur-md bg-slate-50/30 dark:bg-slate-950/30 z-10 select-none">
          <div className="flex items-center space-x-3">
            {/* Hamburger Button (Mobile Only) */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 transition-all cursor-pointer"
              title="Open Navigation"
            >
              <Menu className="w-5.5 h-5.5" />
            </button>
            
            {/* Mobile Branding (Visible only on Mobile) */}
            <div className="flex md:hidden items-center space-x-2">
              <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-gradient-to-tr from-blue-500 to-indigo-600 shadow-md">
                <Wind className="w-4 h-4 text-white" />
              </div>
              <span className="font-extrabold text-sm tracking-tight text-slate-800 dark:text-white">
                Flow AI
              </span>
            </div>

            {/* Desktop Active Chat Title */}
            {selectedId && activeConversation && (
              <span className="hidden md:inline text-sm font-semibold text-slate-700 dark:text-slate-300 px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 max-w-[280px] truncate">
                {activeConversation.title}
              </span>
            )}
          </div>

          {/* Theme switcher */}
          <div className="flex items-center space-x-2">
            <ThemeToggle
              theme={settings.theme}
              onChange={(theme) => handleSettingsChange({ ...settings, theme })}
            />
          </div>
        </header>

        {/* Messaging Container */}
        <div className={`flex-grow overflow-y-auto px-4 md:px-8 py-4 ${getFontSizeClass()}`}>
          {!selectedId || !activeConversation || activeConversation.messages.length === 0 ? (
            /* Welcome Screen (No Active Messages) */
            <WelcomeScreen onSuggestionClick={handleSendMessage} />
          ) : (
            /* Message Feed Display */
            <div className="max-w-[850px] w-full mx-auto pb-4">
              {activeConversation.messages.map((msg) => (
                <ChatMessage key={msg.id} message={msg} />
              ))}
              
              {/* Show loading indicator while waiting for response */}
              {isTyping && <ChatMessage isTyping={true} />}
              <div ref={chatEndRef} />
            </div>
          )}
        </div>

        {/* Message Input Composer (Floating Glassmorphism Input) */}
        <div className="px-4 md:px-8 pb-6 pt-2 bg-gradient-to-t from-slate-50 dark:from-slate-950 to-transparent pointer-events-auto">
          <div className="max-w-[850px] w-full mx-auto select-none">
            <MessageComposer onSend={handleSendMessage} disabled={isTyping} />
            <p className="text-[10px] text-center text-slate-400 dark:text-slate-500 font-normal mt-3 select-none">
              Flow AI can make mistakes. Verify important information.
            </p>
          </div>
        </div>
      </main>

      {/* Settings Modal overlay */}
      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onSettingsChange={handleSettingsChange}
        onClearHistory={handleClearAllHistory}
      />
    </div>
  );
}
