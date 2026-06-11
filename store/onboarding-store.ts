import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { persist, createJSONStorage } from 'zustand/middleware';

interface OnboardingState {
  hasCompletedOnboarding: boolean;
  isFirstTime: boolean;
  lastOnboardingDate: string | null;
  completeOnboarding: () => void;
  resetOnboarding: () => void;
  checkFirstTime: () => boolean;
}

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set, get) => ({
      hasCompletedOnboarding: false,
      isFirstTime: true,
      lastOnboardingDate: null,

      completeOnboarding: () => {
        set({
          hasCompletedOnboarding: true,
          isFirstTime: false,
          lastOnboardingDate: new Date().toISOString(),
        });
      },

      resetOnboarding: () => {
        set({
          hasCompletedOnboarding: false,
          isFirstTime: true,
          lastOnboardingDate: null,
        });
      },

      checkFirstTime: () => {
        return get().isFirstTime;
      },
    }),
    {
      name: 'innerease-onboarding-storage',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        if (state) {
          // Additional logic when store is rehydrated
          console.log('Onboarding store rehydrated:', state);
        }
      },
    }
  )
);
