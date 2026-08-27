export interface Attachment {
  name: string;
  size: number;
  type: string;
  dataUrl?: string; // Storing temporary attachment contents for display/mocking
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  attachments?: Attachment[];
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
}

export interface Suggestion {
  id: string;
  category: 'ideas' | 'write' | 'analyze' | 'learn';
  title: string;
  subtitle: string;
  prompt: string;
}

export interface Settings {
  theme: 'light' | 'dark';
  clearConfirm: boolean;
  voiceLanguage: string;
  fontSize: 'sm' | 'base' | 'lg';
}
