import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { persist, createJSONStorage } from 'zustand/middleware';
import { SleepEntry, SleepQuality } from '@/types';
import { computeSleepHours } from '@/lib/sleep-utils';
import { useNetworkStore } from './network-store';

interface SleepState {
  entries: SleepEntry[];
  isLoading: boolean;
  error: string | null;
  lastSyncTime: string | null;
  pendingSyncCount: number;
  addEntry: (
    date: string,
    hours: number,
    quality?: SleepQuality,
    note?: string,
    bedtime?: string,
    wakeTime?: string
  ) => Promise<void>;
  addEntryFromTimes: (
    wakeDate: string,
    bedtime: string,
    wakeTime: string,
    quality?: SleepQuality,
    note?: string
  ) => Promise<void>;
  updateEntry: (
    id: string,
    fields: Partial<Pick<SleepEntry, 'bedtime' | 'wakeTime' | 'hours' | 'quality' | 'note'>>
  ) => Promise<void>;
  deleteEntry: (id: string) => Promise<void>;
  hasLoggedSleepToday: () => boolean;
  getEntries: () => SleepEntry[];
  getRecentEntries: (count: number) => SleepEntry[];
  clearError: () => void;
  clearAllEntries: () => void;
  syncPendingEntries: () => Promise<void>;
}

export const useSleepStore = create<SleepState>()(
  persist(
    (set, get) => ({
      entries: [],
      isLoading: false,
      error: null,
      lastSyncTime: null,
      pendingSyncCount: 0,

      addEntry: async (date, hours, quality, note, bedtime, wakeTime) => {
        try {
          set({ isLoading: true, error: null });
          const newEntry: SleepEntry = {
            id: `sleep_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            date,
            hours,
            quality,
            note,
            bedtime,
            wakeTime,
            createdAt: new Date().toISOString(),
          };
          set((state) => ({
            entries: [newEntry, ...state.entries],
            isLoading: false,
            pendingSyncCount: state.pendingSyncCount + 1,
          }));
          const networkStore = useNetworkStore.getState();
          networkStore.addToOfflineQueue({
            type: 'sleep',
            data: newEntry,
            action: 'create',
          });
          if (networkStore.isConnected) {
            await get().syncPendingEntries();
          }
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Failed to add sleep entry',
            isLoading: false,
          });
        }
      },

      addEntryFromTimes: async (wakeDate, bedtime, wakeTime, quality, note) => {
        const hours = computeSleepHours(bedtime, wakeTime);
        const dayKey = wakeDate.slice(0, 10);
        const existing = get().entries.find(
          (e) => e.date && String(e.date).slice(0, 10) === dayKey
        );
        if (existing) {
          await get().updateEntry(existing.id, { hours, bedtime, wakeTime, quality, note });
          return;
        }
        await get().addEntry(wakeDate, hours, quality, note, bedtime, wakeTime);
      },

      // ── NEW: update any entry by id ──────────────────────────────────────────
      updateEntry: async (id, fields) => {
        try {
          set({ isLoading: true, error: null });
          // Recompute hours if both times are provided
          const extra: Partial<SleepEntry> = {};
          if (fields.bedtime && fields.wakeTime) {
            extra.hours = computeSleepHours(fields.bedtime, fields.wakeTime);
          }
          set((state) => ({
            entries: state.entries.map((e) =>
              e.id === id ? { ...e, ...fields, ...extra } : e
            ),
            isLoading: false,
            pendingSyncCount: state.pendingSyncCount + 1,
          }));
          const networkStore = useNetworkStore.getState();
          const updated = get().entries.find((e) => e.id === id);
          if (updated) {
            networkStore.addToOfflineQueue({
              type: 'sleep',
              data: updated,
              action: 'update',
            });
            if (networkStore.isConnected) {
              await get().syncPendingEntries();
            }
          }
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Failed to update sleep entry',
            isLoading: false,
          });
        }
      },

      // ── NEW: delete any entry by id ──────────────────────────────────────────
      deleteEntry: async (id) => {
        try {
          set({ isLoading: true, error: null });
          const entry = get().entries.find((e) => e.id === id);
          set((state) => ({
            entries: state.entries.filter((e) => e.id !== id),
            isLoading: false,
          }));
          if (entry) {
            const networkStore = useNetworkStore.getState();
            networkStore.addToOfflineQueue({
              type: 'sleep',
              data: entry,
              action: 'delete',
            });
            if (networkStore.isConnected) {
              await get().syncPendingEntries();
            }
          }
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Failed to delete sleep entry',
            isLoading: false,
          });
        }
      },

      hasLoggedSleepToday: () => {
        const today = new Date().toISOString().slice(0, 10);
        return get().entries.some((e) => e.date && String(e.date).slice(0, 10) === today);
      },

      getEntries: () => {
        return [...get().entries].sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
        );
      },

      getRecentEntries: (count: number) => {
        return get().getEntries().slice(0, count);
      },

      clearError: () => set({ error: null }),

      clearAllEntries: () => {
        set({
          entries: [],
          pendingSyncCount: 0,
          lastSyncTime: null,
          error: null,
        });
      },

      syncPendingEntries: async () => {
        const { pendingSyncCount } = get();
        const networkStore = useNetworkStore.getState();
        if (!networkStore.isConnected || pendingSyncCount === 0) return;
        try {
          await networkStore.syncOfflineData();
          set({ pendingSyncCount: 0, lastSyncTime: new Date().toISOString() });
        } catch (error) {
          console.error('Failed to sync sleep entries:', error);
        }
      },
    }),
    {
      name: 'innerease-sleep-storage',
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