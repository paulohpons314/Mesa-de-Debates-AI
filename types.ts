
export interface Persona {
  id: string;
  name: string;
  role: string;
  description: string;
  traits: string[];
  color: string; // Tailwind color class snippet (e.g., 'blue', 'red')
}

export interface Message {
  id: string;
  senderId: string; // 'user', 'assistant', or persona ID
  senderName: string;
  senderRole?: string;
  content: string;
  timestamp: number;
  isThinking?: boolean;
  relatedToId?: string; // If responding to a specific message
  type?: 'user' | 'assistant' | 'persona';
  metadata?: {
    directive?: string;
  };
}

export type AppStage = 'setup' | 'debate';

export interface DebateContext {
  topic: string;
  selectedPersonas: Persona[];
}
