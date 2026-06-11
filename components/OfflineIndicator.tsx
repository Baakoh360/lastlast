import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { WifiOff, RefreshCw } from 'lucide-react-native';
import { useNetworkStore } from '@/store/network-store';
import { useTheme } from '@/store/theme-store';

interface OfflineIndicatorProps {
  showDetails?: boolean;
  onSyncPress?: () => void;
}

export function OfflineIndicator({ showDetails = false, onSyncPress }: OfflineIndicatorProps) {
  const isConnected = useNetworkStore((s) => s.isConnected);
  const pendingCount = useNetworkStore((s) => s.offlineQueue.length);
  const { colors } = useTheme();

  if (isConnected && pendingCount === 0) {
    return null;
  }

  return (
    <View
      style={[
        styles.banner,
        {
          backgroundColor: isConnected ? colors.status.warning + '22' : colors.status.error + '22',
          borderBottomColor: colors.border,
        },
      ]}
    >
      <WifiOff size={16} color={isConnected ? colors.status.warning : colors.status.error} />
      <View style={styles.textBlock}>
        <Text style={[styles.title, { color: colors.text.primary }]}>
          {isConnected ? 'Sync pending' : 'You are offline'}
        </Text>
        {showDetails && (
          <Text style={[styles.sub, { color: colors.text.secondary }]}>
            {pendingCount > 0
              ? `${pendingCount} item(s) waiting to sync`
              : 'Changes will sync when you reconnect'}
          </Text>
        )}
      </View>
      {onSyncPress && isConnected && pendingCount > 0 && (
        <TouchableOpacity onPress={onSyncPress} style={styles.syncBtn} activeOpacity={0.8}>
          <RefreshCw size={16} color={colors.primary} />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 10,
    borderBottomWidth: 1,
  },
  textBlock: {
    flex: 1,
  },
  title: {
    fontSize: 13,
    fontWeight: '600',
  },
  sub: {
    fontSize: 11,
    marginTop: 2,
  },
  syncBtn: {
    padding: 6,
  },
});
