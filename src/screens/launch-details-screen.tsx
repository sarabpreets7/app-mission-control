import { useEffect, useMemo, useState } from 'react';
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';

import { LaunchpadMap } from '@/src/components/launchpad-map';
import { useMissionData } from '@/src/hooks/use-spacex-data';
import { loadNote, notesStorageLabel, saveNote } from '@/src/lib/cache/notes';
import { formatLaunchDate } from '@/src/lib/utils/date';
import { withRelations } from '@/src/lib/utils/launches';
import { useBookmarksStore } from '@/src/state/bookmarks-store';

type DetailTab = 'overview' | 'launchpad' | 'media';

function TabButton({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable style={[styles.tabButton, active && styles.tabButtonActive]} onPress={onPress}>
      <Text style={[styles.tabText, active && styles.tabTextActive]}>{label}</Text>
    </Pressable>
  );
}

export function LaunchDetailsScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const launchId = params.id;

  const { data } = useMissionData();
  const { hydrate, isBookmarked, toggleBookmark } = useBookmarksStore();

  const [activeTab, setActiveTab] = useState<DetailTab>('overview');
  const [note, setNote] = useState('');
  const [noteSaving, setNoteSaving] = useState(false);
  const [noteFeedback, setNoteFeedback] = useState('');

  useEffect(() => {
    hydrate().catch(() => undefined);
  }, [hydrate]);

  const launch = useMemo(() => {
    if (!launchId || !data?.cache) {
      return null;
    }

    return withRelations(data.cache, launchId);
  }, [data?.cache, launchId]);

  useEffect(() => {
    if (!launchId) {
      return;
    }
    loadNote(launchId)
      .then((value) => setNote(value))
      .catch(() => setNote(''));
  }, [launchId]);

  if (!launchId || !launch) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorTitle}>Launch not found.</Text>
      </View>
    );
  }

  const bookmarked = isBookmarked(launchId);

  const handleSaveNote = async () => {
    setNoteSaving(true);
    setNoteFeedback('');
    try {
      await saveNote(launchId, note);
      setNoteFeedback('Note saved successfully.');
    } catch {
      setNoteFeedback('Could not save note. Please try again.');
    } finally {
      setNoteSaving(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{launch.missionName}</Text>
      <Text style={styles.subtitle}>{formatLaunchDate(launch.dateUtc)}</Text>

      <View style={styles.row}>
        <Pressable
          style={[styles.actionButton, bookmarked ? styles.secondaryButton : styles.primaryButton]}
          onPress={() => toggleBookmark(launchId)}>
          <Text style={styles.actionButtonText}>{bookmarked ? 'Remove Bookmark' : 'Add Bookmark'}</Text>
        </Pressable>
      </View>

      <View style={styles.tabsRow}>
        <TabButton label="Overview" active={activeTab === 'overview'} onPress={() => setActiveTab('overview')} />
        <TabButton label="Launchpad" active={activeTab === 'launchpad'} onPress={() => setActiveTab('launchpad')} />
        <TabButton label="Media" active={activeTab === 'media'} onPress={() => setActiveTab('media')} />
      </View>

      {activeTab === 'overview' ? (
        <View style={styles.panel}>
          <Text style={styles.field}>Rocket: {launch.rocket?.name ?? launch.rocketId}</Text>
          <Text style={styles.field}>Status: {launch.statusLabel}</Text>
          <Text style={styles.field}>Launchpad: {launch.launchpad?.fullName ?? 'Unknown'}</Text>
          <Text style={styles.field}>Payload Count: {launch.payloadIds.length}</Text>
          <Text style={styles.fieldLabel}>Mission Details</Text>
          <Text style={styles.bodyCopy}>{launch.details ?? 'No mission details were published.'}</Text>

          <Text style={styles.fieldLabel}>Private Notes ({notesStorageLabel()})</Text>
          <TextInput
            multiline
            value={note}
            onChangeText={setNote}
            placeholder="Write your private launch notes"
            placeholderTextColor="#8ea5bd"
            style={styles.noteInput}
          />
          <Pressable style={styles.primaryButton} onPress={handleSaveNote} disabled={noteSaving}>
            <Text style={styles.actionButtonText}>{noteSaving ? 'Saving...' : 'Save Note'}</Text>
          </Pressable>
          {noteFeedback.length > 0 ? (
            <Text style={[styles.bodyCopy, noteFeedback.startsWith('Could') ? styles.errorCopy : styles.successCopy]}>
              {noteFeedback}
            </Text>
          ) : null}
          {Platform.OS === 'web' ? (
            <Text style={styles.helperCopy}>Web uses browser local storage for notes.</Text>
          ) : null}
        </View>
      ) : null}

      {activeTab === 'launchpad' ? (
        <View style={styles.panel}>
          {launch.launchpad ? (
            <>
              <Text style={styles.fieldLabel}>{launch.launchpad.fullName}</Text>
              <Text style={styles.bodyCopy}>{launch.launchpad.details}</Text>
              <LaunchpadMap launchpad={launch.launchpad} />
            </>
          ) : (
            <Text style={styles.bodyCopy}>No launchpad data available for this mission.</Text>
          )}
        </View>
      ) : null}

      {activeTab === 'media' ? (
        <View style={styles.panel}>
          {launch.patchImage ? <Image source={{ uri: launch.patchImage }} style={styles.patchImage} resizeMode="contain" /> : null}
          <Text style={styles.fieldLabel}>External Links</Text>
          <Text style={styles.bodyCopy}>Article: {launch.articleUrl ?? 'N/A'}</Text>
          <Text style={styles.bodyCopy}>Webcast: {launch.webcastUrl ?? 'N/A'}</Text>
          <Text style={styles.bodyCopy}>Wikipedia: {launch.wikipediaUrl ?? 'N/A'}</Text>

          <Text style={[styles.fieldLabel, { marginTop: 8 }]}>Flickr Images</Text>
          {launch.flickrImages.length === 0 ? <Text style={styles.bodyCopy}>No images available.</Text> : null}
          {launch.flickrImages.slice(0, 4).map((imageUrl) => (
            <Image key={imageUrl} source={{ uri: imageUrl }} style={styles.mediaImage} resizeMode="cover" />
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#081421',
  },
  content: {
    padding: 14,
    paddingBottom: 40,
    gap: 10,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#081421',
  },
  errorTitle: {
    color: '#efb3b3',
    fontWeight: '700',
  },
  title: {
    color: '#f1f8ff',
    fontSize: 24,
    fontWeight: '800',
  },
  subtitle: {
    color: '#92a9bf',
    fontSize: 13,
  },
  row: {
    flexDirection: 'row',
  },
  actionButton: {
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  primaryButton: {
    backgroundColor: '#2a75bf',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  secondaryButton: {
    backgroundColor: '#596b81',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  actionButtonText: {
    color: '#f2f8ff',
    fontWeight: '700',
    textAlign: 'center',
  },
  tabsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  tabButton: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#2a4159',
    backgroundColor: '#0f1d2c',
    paddingVertical: 8,
    alignItems: 'center',
  },
  tabButtonActive: {
    backgroundColor: '#2e6ead',
    borderColor: '#5f98d0',
  },
  tabText: {
    color: '#aec4da',
    fontWeight: '600',
    fontSize: 12,
  },
  tabTextActive: {
    color: '#f0f7ff',
  },
  panel: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#24384c',
    backgroundColor: '#0f1d2b',
    padding: 12,
    gap: 8,
  },
  field: {
    color: '#c8def4',
    fontSize: 13,
  },
  fieldLabel: {
    color: '#e8f3ff',
    fontWeight: '700',
    fontSize: 14,
  },
  bodyCopy: {
    color: '#9fb6ce',
    fontSize: 13,
    lineHeight: 18,
  },
  noteInput: {
    borderRadius: 10,
    borderColor: '#27415a',
    borderWidth: 1,
    minHeight: 92,
    color: '#eaf5ff',
    paddingHorizontal: 10,
    paddingVertical: 10,
    textAlignVertical: 'top',
    backgroundColor: '#0a1521',
  },
  patchImage: {
    width: 120,
    height: 120,
    alignSelf: 'center',
    marginBottom: 8,
  },
  mediaImage: {
    width: '100%',
    height: 180,
    borderRadius: 10,
  },
  successCopy: {
    color: '#8dd1a5',
  },
  errorCopy: {
    color: '#e5a1a1',
  },
  helperCopy: {
    color: '#7e95ad',
    fontSize: 12,
  },
});
