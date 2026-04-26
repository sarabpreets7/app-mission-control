import { StyleSheet, Text, View } from 'react-native';

import { formatRelativeTime } from '@/src/lib/utils/date';

interface SyncStatusProps {
  lastSyncedAt: string | null;
  isFromCache: boolean;
}

export function SyncStatus({ lastSyncedAt, isFromCache }: SyncStatusProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Last synced: {formatRelativeTime(lastSyncedAt)}</Text>
      <Text style={styles.text}>{isFromCache ? 'Offline cache mode' : 'Live data mode'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1a2636',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
  },
  text: {
    color: '#9bb9d9',
    fontSize: 12,
  },
});
