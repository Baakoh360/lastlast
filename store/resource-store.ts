import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Resource } from '@/types';

interface ResourceState {
  completedIds: string[];
  markCompleted: (id: string) => void;
  isCompleted: (id: string) => boolean;
  /** Returns resources to display: rotates by day, puts completed items last so user sees fresh content. */
  getResourcesToShow: (pool: Resource[], typeFilter: Resource['type'] | 'all', limit: number) => Resource[];
  /** Returns related resources (e.g. for detail page), excluding current and preferring uncompleted. */
  getRelatedResources: (pool: Resource[], currentId: string, type?: Resource['type'], limit?: number) => Resource[];
}

function getDaySeed(): number {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  return Math.floor((now.getTime() - start.getTime()) / (24 * 60 * 60 * 1000));
}

export const useResourceStore = create<ResourceState>()(
  persist(
    (set, get) => ({
      completedIds: [],

      markCompleted: (id) => {
        set((state) => ({
          completedIds: state.completedIds.includes(id)
            ? state.completedIds
            : [...state.completedIds, id],
        }));
      },

      isCompleted: (id) => get().completedIds.includes(id),

      getResourcesToShow: (pool, typeFilter, limit) => {
        const { completedIds } = get();
        let list = typeFilter === 'all' ? [...pool] : pool.filter((r) => r.type === typeFilter);
        const seed = getDaySeed();
        const startIndex = seed % Math.max(1, list.length);
        const rotated = [...list.slice(startIndex), ...list.slice(0, startIndex)];
        const uncompleted = rotated.filter((r) => !completedIds.includes(r.id));
        const completed = rotated.filter((r) => completedIds.includes(r.id));
        const combined = [...uncompleted, ...completed];
        return combined.slice(0, limit);
      },

      getRelatedResources: (pool, currentId, type, limit = 3) => {
        const { completedIds } = get();
        const current = pool.find((r) => r.id === currentId);
        let candidates = pool.filter((r) => r.id !== currentId && (type ? r.type === type : true));
        const uncompleted = candidates.filter((r) => !completedIds.includes(r.id));
        const completed = candidates.filter((r) => completedIds.includes(r.id));
        const seed = getDaySeed() + currentId.length;
        const shuffle = (arr: Resource[]) => {
          const out = [...arr];
          for (let i = out.length - 1; i > 0; i--) {
            const j = (seed + i) % (i + 1);
            [out[i], out[j]] = [out[j], out[i]];
          }
          return out;
        };
        const combined = [...shuffle(uncompleted), ...shuffle(completed)];
        return combined.slice(0, limit);
      },
    }),
    {
      name: 'innerease-resource-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ completedIds: state.completedIds }),
    }
  )
);
