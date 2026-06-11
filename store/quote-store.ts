import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { persist, createJSONStorage } from 'zustand/middleware';

interface QuoteState {
  lastQuoteDateShown: string | null;
  hasShownQuoteToday: () => boolean;
  markQuoteShownToday: () => void;
}

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export const useQuoteStore = create<QuoteState>()(
  persist(
    (set, get) => ({
      lastQuoteDateShown: null,

      hasShownQuoteToday: () => {
        const today = getTodayKey();
        return get().lastQuoteDateShown === today;
      },

      markQuoteShownToday: () => {
        set({ lastQuoteDateShown: getTodayKey() });
      },
    }),
    {
      name: 'innerease-quote-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
