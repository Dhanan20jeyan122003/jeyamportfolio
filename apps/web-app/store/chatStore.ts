import { create } from 'zustand';

export interface Message {
  role: 'user' | 'ai';
  content: string;
}

interface ChatState {
  isOpen: boolean;
  messages: Message[];
  isStreaming: boolean;
  toggleChat: () => void;
  setIsOpen: (isOpen: boolean) => void;
  addMessage: (message: Message) => void;
  updateLastMessage: (content: string) => void;
  setStreaming: (isStreaming: boolean) => void;
  clearMessages: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  isOpen: false,
  messages: [],
  isStreaming: false,
  toggleChat: () => set((state) => ({ isOpen: !state.isOpen })),
  setIsOpen: (isOpen) => set({ isOpen }),
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  // Replace the last message with a new object (the old version mutated it in place, so React could miss updates)
  updateLastMessage: (content) => set((state) => {
    if (state.messages.length === 0) return state;
    const last = state.messages[state.messages.length - 1];
    return { messages: [...state.messages.slice(0, -1), { ...last, content: last.content + content }] };
  }),
  setStreaming: (isStreaming) => set({ isStreaming }),
  clearMessages: () => set({ messages: [] }),
}));
