import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { persist, createJSONStorage } from 'zustand/middleware';
import NetInfo from '@react-native-community/netinfo';
import { useAuthStore } from './auth-store';

interface OfflineData {
  id: string;
  type: 'mood' | 'journal' | 'sleep' | 'chat' | 'settings';
  data: any;
  timestamp: string;
  action: 'create' | 'update' | 'delete';
}

interface NetworkState {
  isConnected: boolean;
  isInternetReachable: boolean | null;
  connectionType: string | null;
  offlineQueue: OfflineData[];
  lastSyncTime: string | null;
  
  // Actions
  setNetworkStatus: (isConnected: boolean, isInternetReachable: boolean | null, connectionType: string | null) => void;
  addToOfflineQueue: (item: Omit<OfflineData, 'id' | 'timestamp'>) => void;
  removeFromOfflineQueue: (id: string) => void;
  clearOfflineQueue: () => void;
  syncOfflineData: () => Promise<void>;
  updateLastSyncTime: () => void;
  getOfflineIndicatorText: () => string;
}

export const useNetworkStore = create<NetworkState>()(
  persist(
    (set, get) => ({
      isConnected: true,
      isInternetReachable: null,
      connectionType: null,
      offlineQueue: [],
      lastSyncTime: null,

      setNetworkStatus: (isConnected, isInternetReachable, connectionType) => {
        const wasOffline = !get().isConnected;
        const isNowOnline = isConnected;
        
        set({
          isConnected,
          isInternetReachable,
          connectionType,
        });

        // Auto-sync when coming back online
        if (wasOffline && isNowOnline) {
          get().syncOfflineData();
        }
      },

      addToOfflineQueue: (item) => {
        const offlineItem: OfflineData = {
          ...item,
          id: `offline_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          timestamp: new Date().toISOString(),
        };

        set((state) => ({
          offlineQueue: [...state.offlineQueue, offlineItem],
        }));
      },

      removeFromOfflineQueue: (id) => {
        set((state) => ({
          offlineQueue: state.offlineQueue.filter(item => item.id !== id),
        }));
      },

      clearOfflineQueue: () => {
        set({ offlineQueue: [] });
      },

      syncOfflineData: async () => {
        const { isConnected, offlineQueue } = get();
        if (!isConnected || offlineQueue.length === 0) return;
        // No backend: clear queue and mark as synced (data is already saved locally in stores)
        set({ offlineQueue: [], lastSyncTime: new Date().toISOString() });
      },

      updateLastSyncTime: () => {
        set({ lastSyncTime: new Date().toISOString() });
      },

      getOfflineIndicatorText: () => {
        const { isConnected, offlineQueue, lastSyncTime } = get();
        
        if (!isConnected) {
          if (offlineQueue.length > 0) {
            return `Offline • ${offlineQueue.length} items pending sync`;
          }
          return 'Offline • All data saved locally';
        }
        
        if (offlineQueue.length > 0) {
          return `Online • Syncing ${offlineQueue.length} items...`;
        }
        
        if (lastSyncTime) {
          const syncDate = new Date(lastSyncTime);
          const now = new Date();
          const diffMinutes = Math.floor((now.getTime() - syncDate.getTime()) / (1000 * 60));
          
          if (diffMinutes < 1) {
            return 'Online • Just synced';
          } else if (diffMinutes < 60) {
            return `Online • Synced ${diffMinutes}m ago`;
          } else {
            const diffHours = Math.floor(diffMinutes / 60);
            return `Online • Synced ${diffHours}h ago`;
          }
        }
        
        return 'Online • Ready to sync';
      },
    }),
    {
      name: 'innerease-network-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        offlineQueue: state.offlineQueue,
        lastSyncTime: state.lastSyncTime,
      }),
    }
  )
);

// Initialize network monitoring
let unsubscribe: (() => void) | null = null;

export const initializeNetworkMonitoring = () => {
  if (unsubscribe) {
    unsubscribe();
  }

  unsubscribe = NetInfo.addEventListener(state => {
    useNetworkStore.getState().setNetworkStatus(
      state.isConnected ?? false,
      state.isInternetReachable,
      state.type
    );
  });

  return unsubscribe;
};

export const cleanupNetworkMonitoring = () => {
  if (unsubscribe) {
    unsubscribe();
    unsubscribe = null;
  }
};
