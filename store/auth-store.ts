import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { persist, createJSONStorage } from 'zustand/middleware';
import { User } from '@/types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  anonymousLogin: (username: string) => Promise<void>;
  updateUsername: (newUsername: string) => Promise<void>;
  logout: () => Promise<void>;
}

function makeId(): string {
  return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      anonymousLogin: async (username: string) => {
        set({ isLoading: true, error: null });
        const user: User = {
          id: makeId(),
          username: username.trim(),
          email: '',
          createdAt: new Date().toISOString(),
        };
        set({ user, isAuthenticated: true, isLoading: false });
      },

      updateUsername: async (newUsername: string) => {
        set({ isLoading: true, error: null });
        const trimmed = newUsername.trim();
        if (!trimmed) {
          set({ error: 'Username cannot be empty', isLoading: false });
          return;
        }
        set((s) => ({
          user: s.user ? { ...s.user, username: trimmed } : null,
          isLoading: false,
        }));
      },

      logout: async () => {
        set({ user: null, isAuthenticated: false, isLoading: false });
      },
    }),
    { name: 'innerease-auth-storage', storage: createJSONStorage(() => AsyncStorage) }
  )
);
