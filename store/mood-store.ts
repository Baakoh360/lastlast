import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { persist, createJSONStorage } from 'zustand/middleware';
import { MoodEntry, MoodType } from '@/types';
import { useNetworkStore } from './network-store';

function todayDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function entryDateKey(entry: MoodEntry): string {
  const raw = (entry as MoodEntry & { date?: string }).date ?? entry.timestamp;
  return raw ? String(raw).slice(0, 10) : '';
}

interface MoodState {
  entries: MoodEntry[];
  isLoading: boolean;
  error: string | null;
  lastSyncTime: string | null;
  pendingSyncCount: number;
  addEntry: (mood: MoodEntry['mood'], note?: string) => Promise<void>;
  /** Tap same mood to clear; tap another to switch today's log. */
  toggleTodayMood: (mood: MoodType) => Promise<void>;
  getTodayMood: () => MoodType | null;
  getEntries: () => MoodEntry[];
  getRecentEntries: (count: number) => MoodEntry[];
  hasLoggedMoodToday: () => boolean;
  clearError: () => void;
  deleteEntry: (id: string) => void;
  clearAllEntries: () => void;
  syncPendingEntries: () => Promise<void>;
  markEntryAsSynced: (id: string) => void;
}

export const useMoodStore = create<MoodState>()(
  persist(
    (set, get) => ({
      entries: [],
      isLoading: false,
      error: null,
      lastSyncTime: null,
      pendingSyncCount: 0,

      getTodayMood: () => {
        const key = todayDateKey();
        const hit = get().entries.find((e) => entryDateKey(e) === key);
        return hit?.mood ?? null;
      },

      toggleTodayMood: async (mood) => {
        const key = todayDateKey();
        const todayEntry = get().entries.find((e) => entryDateKey(e) === key);
        if (todayEntry?.mood === mood) {
          get().deleteEntry(todayEntry.id);
          return;
        }
        if (todayEntry) {
          const now = new Date().toISOString();
          set((state) => ({
            entries: state.entries.map((e) =>
              e.id === todayEntry.id
                ? ({ ...e, mood, timestamp: now, date: now } as MoodEntry & { date: string })
                : e
            ),
          }));
          return;
        }
        await get().addEntry(mood);
      },

      addEntry: async (mood, note) => {
        try {
          set({ isLoading: true, error: null });

          const now = new Date().toISOString();
          const newEntry = {
            id: `mood_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            date: now,
            timestamp: now,
            mood,
            intensity: 3,
            note: note || undefined,
          } as MoodEntry;

          // Always save locally first (offline-first approach)
          set((state) => ({
            entries: [newEntry, ...state.entries],
            isLoading: false,
            pendingSyncCount: state.pendingSyncCount + 1,
          }));

          // Add to offline queue for syncing when online
          const networkStore = useNetworkStore.getState();
          networkStore.addToOfflineQueue({
            type: 'mood',
            data: newEntry,
            action: 'create',
          });

          // If online, try to sync immediately
          if (networkStore.isConnected) {
            await get().syncPendingEntries();
          }
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Failed to add mood entry',
            isLoading: false
          });
        }
      },

      getEntries: () => {
        const { entries } = get();
        const sortKey = (e: MoodEntry) =>
          new Date((e as MoodEntry & { date?: string }).date ?? e.timestamp).getTime();
        return [...entries].sort((a, b) => sortKey(b) - sortKey(a));
      },

      getRecentEntries: (count) => {
        return get().getEntries().slice(0, count);
      },

      hasLoggedMoodToday: () => get().getTodayMood() != null,

      clearError: () => {
        set({ error: null });
      },

      deleteEntry: (id) => {
        set((state) => ({
          entries: state.entries.filter(entry => entry.id !== id),
        }));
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
          console.error('Failed to sync mood entries:', error);
        }
      },

      markEntryAsSynced: (id) => {
        set((state) => ({
          pendingSyncCount: Math.max(0, state.pendingSyncCount - 1),
        }));
      },
    }),
    {
      name: 'innerease-mood-storage',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.isLoading = false;
          state.error = null;
        }
      },
    }
  )
);