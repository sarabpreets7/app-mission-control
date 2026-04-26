import { useEffect, useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { useMissionData } from '@/src/hooks/use-spacex-data';
import { withRelations } from '@/src/lib/utils/launches';
import { useBookmarksStore } from '@/src/state/bookmarks-store';

export function BookmarksScreen() {
  const router = useRouter();
  const { data } = useMissionData();
  const { launchIds, hydrate } = useBookmarksStore();

  useEffect(() => {
    hydrate().catch(() => undefined);
  }, [hydrate]);

  const launches = useMemo(() => {
    if (!data?.cache) {
      return [];
    }

    return launchIds
      .map((id) => withRelations(data.cache, id))
      .filter((item): item is NonNullable<typeof item> => Boolean(item));
  }, [data?.cache, launchIds]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Bookmarks</Text>
      <Text style={styles.subtitle}>Saved launches with private notes support</Text>

      <FlatList
        data={launches}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={<Text style={styles.empty}>No bookmarks yet.</Text>}
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() => router.push({ pathname: '/launch/[id]', params: { id: item.id } })}>
            <Text style={styles.cardTitle}>{item.missionName}</Text>
            <Text style={styles.cardSub}>{item.rocket?.name ?? item.rocketId}</Text>
            <Text style={styles.cardSub}>{item.launchpad?.name ?? 'Unknown launchpad'}</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#081421',
    paddingHorizontal: 14,
    paddingTop: 14,
  },
  title: {
    color: '#eef5fe',
    fontSize: 24,
    fontWeight: '800',
  },
  subtitle: {
    color: '#9cb4cc',
    marginTop: 4,
    marginBottom: 12,
  },
  listContent: {
    paddingBottom: 100,
    gap: 10,
  },
  card: {
    borderRadius: 12,
    backgroundColor: '#111f2d',
    borderColor: '#26384a',
    borderWidth: 1,
    padding: 12,
    gap: 4,
  },
  cardTitle: {
    color: '#ebf5ff',
    fontWeight: '700',
    fontSize: 16,
  },
  cardSub: {
    color: '#9db6ce',
    fontSize: 12,
  },
  empty: {
    color: '#9db6ce',
    marginTop: 20,
    textAlign: 'center',
  },
});
