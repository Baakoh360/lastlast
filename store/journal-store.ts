import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { persist, createJSONStorage } from 'zustand/middleware';
import { JournalEntry } from '@/types';
import { useNetworkStore } from './network-store';

interface JournalState {
  entries: JournalEntry[];
  isLoading: boolean;
  error: string | null;
  lastSyncTime: string | null;
  pendingSyncCount: number;
  addEntry: (title: string, content: string, tags?: string[], mood?: JournalEntry['mood'], moodNote?: string) => Promise<void>;
  addMoodEntry: (mood: JournalEntry['mood']) => Promise<string>; // Returns entry ID for navigation
  updateEntry: (id: string, updates: Partial<JournalEntry>) => Promise<void>;
  deleteEntry: (id: string) => Promise<void>;
  clearAllEntries: () => void;
  getEntries: () => JournalEntry[];
  getEntryById: (id: string) => JournalEntry | undefined;
  syncPendingEntries: () => Promise<void>;
}

export const useJournalStore = create<JournalState>()(
  persist(
    (set, get) => ({
      entries: [],
      isLoading: false,
      error: null,
      lastSyncTime: null,
      pendingSyncCount: 0,

      addEntry: async (title, content, tags, mood, moodNote) => {
        try {
          set({ isLoading: true, error: null });

          const now = new Date().toISOString();
          const newEntry: JournalEntry & { date?: string } = {
            id: `journal_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            date: now,
            timestamp: now,
            createdAt: now,
            title,
            content,
            tags,
            mood,
            moodNote,
          };

          // Always save locally first (offline-first approach)
          set((state) => ({
            entries: [newEntry, ...state.entries],
            isLoading: false,
            pendingSyncCount: state.pendingSyncCount + 1,
          }));

          // Add to offline queue for syncing when online
          const networkStore = useNetworkStore.getState();
          networkStore.addToOfflineQueue({
            type: 'journal',
            data: newEntry,
            action: 'create',
          });

          // If online, try to sync immediately
          if (networkStore.isConnected) {
            await get().syncPendingEntries();
          }
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Failed to add journal entry',
            isLoading: false
          });
        }
      },

      addMoodEntry: async (mood) => {
        try {
          set({ isLoading: true, error: null });

          const now = new Date().toISOString();
          const moodLabels = {
            great: 'Great',
            good: 'Good', 
            okay: 'Okay',
            bad: 'Bad',
            awful: 'Awful'
          };

          const newEntry: JournalEntry & { date?: string } = {
            id: `journal_mood_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            date: now,
            timestamp: now,
            createdAt: now,
            title: `Feeling ${moodLabels[mood]} Today`,
            content: '', // Empty content to be filled by user
            mood,
            tags: ['mood-tracking'],
          };

          // Always save locally first (offline-first approach)
          set((state) => ({
            entries: [newEntry, ...state.entries],
            isLoading: false,
            pendingSyncCount: state.pendingSyncCount + 1,
          }));

          // Add to offline queue for syncing when online
          const networkStore = useNetworkStore.getState();
          networkStore.addToOfflineQueue({
            type: 'journal',
            data: newEntry,
            action: 'create',
          });

          // If online, try to sync immediately
          if (networkStore.isConnected) {
            await get().syncPendingEntries();
          }

          return newEntry.id;
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Failed to add mood entry',
            isLoading: false
          });
          throw error;
        }
      },

      updateEntry: async (id, updates) => {
        try {
          set({ isLoading: true, error: null });

          const updatedAt = new Date().toISOString();
          set((state) => ({
            entries: state.entries.map((entry) =>
              entry.id === id ? { ...entry, ...updates, updatedAt } : entry
            ),
            isLoading: false,
            pendingSyncCount: state.pendingSyncCount + 1,
          }));

          // Add to offline queue for syncing when online
          const networkStore = useNetworkStore.getState();
          networkStore.addToOfflineQueue({
            type: 'journal',
            data: { id, updates },
            action: 'update',
          });

          // If online, try to sync immediately
          if (networkStore.isConnected) {
            await get().syncPendingEntries();
          }
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Failed to update journal entry',
            isLoading: false
          });
        }
      },

      deleteEntry: async (id) => {
        try {
          set({ isLoading: true, error: null });

          set((state) => ({
            entries: state.entries.filter((entry) => entry.id !== id),
            isLoading: false,
            pendingSyncCount: state.pendingSyncCount + 1,
          }));

          // Add to offline queue for syncing when online
          const networkStore = useNetworkStore.getState();
          networkStore.addToOfflineQueue({
            type: 'journal',
            data: { id },
            action: 'delete',
          });

          // If online, try to sync immediately
          if (networkStore.isConnected) {
            await get().syncPendingEntries();
          }
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Failed to delete journal entry',
            isLoading: false
          });
        }
      },

      clearAllEntries: () => {
        set({
          entries: [],
          isLoading: false,
          error: null,
          pendingSyncCount: 0,
          lastSyncTime: null,
        });
      },

      syncPendingEntries: async () => {
        const { pendingSyncCount } = get();
        const networkStore = useNetworkStore.getState();

        if (!networkStore.isConnected || pendingSyncCount === 0) {
          return;
        }

        try {
          await networkStore.syncOfflineData();
          set({
            pendingSyncCount: 0,
            lastSyncTime: new Date().toISOString(),
          });
        } catch (error) {
          console.error('Failed to sync journal entries:', error);
        }
      },

      getEntries: () => {
        return get().entries;
      },

      getEntryById: (id) => {
        return get().entries.find((entry) => entry.id === id);
      },
    }),
    {
      name: 'innerease-journal-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);