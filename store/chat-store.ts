import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { persist, createJSONStorage } from 'zustand/middleware';

export type MessageType = {
    id: string;
    text: string;
    sender: 'user' | 'therapist';
    timestamp: string;
};

type ChatSession = {
    therapistId: string;
    therapistName?: string; // Added to store therapist name
    messages: MessageType[];
    lastUpdated: string;
};

interface ChatState {
    chatSessions: Record<string, ChatSession>; // therapistId -> ChatSession
    isLoading: boolean;
    error: string | null;

    // Actions
    getMessages: (therapistId: string) => MessageType[];
    addMessage: (therapistId: string, message: MessageType) => void;
    addMessages: (therapistId: string, messages: MessageType[]) => void;
    initializeChat: (therapistId: string, therapistName: string) => void;
    getChatSession: (therapistId: string) => ChatSession | undefined;
    clearChat: (therapistId: string) => void;
    clearAllChats: () => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;

    // Utility methods
    getLastMessage: (therapistId: string) => MessageType | undefined;
    getAllChatSessions: () => ChatSession[];
    hasMessages: (therapistId: string) => boolean;
}

export const useChatStore = create<ChatState>()(
    persist(
        (set, get) => ({
            chatSessions: {},
            isLoading: false,
            error: null,

            getMessages: (therapistId: string) => {
                const session = get().chatSessions[therapistId];
                return session?.messages || [];
            },

            addMessage: (therapistId: string, message: MessageType) => {
                set((state) => {
                    const existingSession = state.chatSessions[therapistId];

                    return {
                        chatSessions: {
                            ...state.chatSessions,
                            [therapistId]: {
                                therapistId,
                                therapistName: existingSession?.therapistName,
                                messages: [
                                    ...(existingSession?.messages || []),
                                    message,
                                ],
                                lastUpdated: new Date().toISOString(),
                            },
                        },
                    };
                });
            },

            addMessages: (therapistId: string, messages: MessageType[]) => {
                set((state) => {
                    const existingSession = state.chatSessions[therapistId];

                    return {
                        chatSessions: {
                            ...state.chatSessions,
                            [therapistId]: {
                                therapistId,
                                therapistName: existingSession?.therapistName,
                                messages: [
                                    ...(existingSession?.messages || []),
                                    ...messages,
                                ],
                                lastUpdated: new Date().toISOString(),
                            },
                        },
                    };
                });
            },

            initializeChat: (therapistId: string, therapistName: string) => {
                const existingSession = get().chatSessions[therapistId];

                // Only initialize if no existing session or if session is empty
                if (!existingSession || existingSession.messages.length === 0) {
                    const initialMessage: MessageType = {
                        id: `msg_${Date.now()}`,
                        text:
                            'Thank you for reaching out. This is a confidential space for supportive discussion.\n\nWhat would you like to focus on today?',
                        sender: 'therapist',
                        timestamp: new Date().toISOString(),
                    };

                    set((state) => ({
                        chatSessions: {
                            ...state.chatSessions,
                            [therapistId]: {
                                therapistId,
                                therapistName,
                                messages: [initialMessage],
                                lastUpdated: new Date().toISOString(),
                            },
                        },
                    }));
                } else if (existingSession && !existingSession.therapistName) {
                    // Update existing session with therapist name if missing
                    set((state) => ({
                        chatSessions: {
                            ...state.chatSessions,
                            [therapistId]: {
                                ...existingSession,
                                therapistName,
                            },
                        },
                    }));
                }
            },

            getChatSession: (therapistId: string) => {
                return get().chatSessions[therapistId];
            },

            clearChat: (therapistId: string) => {
                set((state) => {
                    const newSessions = { ...state.chatSessions };
                    delete newSessions[therapistId];
                    return { chatSessions: newSessions };
                });
            },

            clearAllChats: () => {
                set({ chatSessions: {} });
            },

            setLoading: (loading: boolean) => {
                set({ isLoading: loading });
            },

            setError: (error: string | null) => {
                set({ error });
            },

            // Utility methods
            getLastMessage: (therapistId: string) => {
                const messages = get().getMessages(therapistId);
                return messages.length > 0 ? messages[messages.length - 1] : undefined;
            },

            getAllChatSessions: () => {
                return Object.values(get().chatSessions).sort(
                    (a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime()
                );
            },

            hasMessages: (therapistId: string) => {
                const session = get().chatSessions[therapistId];
                return Boolean(session && session.messages.length > 0);
            },
        }),
        {
            name: 'innerease-chat-storage',
            storage: createJSONStorage(() => AsyncStorage),
            // Optional: Add version for future migrations
            version: 1,
            // Optional: Customize what gets persisted
            partialize: (state) => ({
                chatSessions: state.chatSessions,
                // Don't persist loading and error states
            }),
        }
    )
);