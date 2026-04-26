import { memo } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import type { DatePreset, LaunchStatus, SortOption } from '@/src/types/spacex';

interface SelectItem {
  id: string;
  label: string;
}

interface FilterControlsProps {
  searchTerm: string;
  datePreset: DatePreset;
  statuses: LaunchStatus[];
  selectedRocketIds: string[];
  selectedLaunchpadIds: string[];
  sortBy: SortOption;
  rocketItems: SelectItem[];
  launchpadItems: SelectItem[];
  onSearchChange: (value: string) => void;
  onDatePresetChange: (value: DatePreset) => void;
  onStatusToggle: (value: LaunchStatus) => void;
  onRocketToggle: (value: string) => void;
  onLaunchpadToggle: (value: string) => void;
  onSortChange: (value: SortOption) => void;
  onClear: () => void;
}

function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable style={[styles.chip, selected && styles.chipSelected]} onPress={onPress}>
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text>
    </Pressable>
  );
}

function SectionTitle({ title }: { title: string }) {
  return <Text style={styles.sectionTitle}>{title}</Text>;
}

function mapSortLabel(sortBy: SortOption): string {
  switch (sortBy) {
    case 'date_asc':
      return 'Date: Oldest';
    case 'mission_asc':
      return 'Mission: A-Z';
    default:
      return 'Date: Newest';
  }
}

export const FilterControls = memo(function FilterControls({
  searchTerm,
  datePreset,
  statuses,
  selectedRocketIds,
  selectedLaunchpadIds,
  sortBy,
  rocketItems,
  launchpadItems,
  onSearchChange,
  onDatePresetChange,
  onStatusToggle,
  onRocketToggle,
  onLaunchpadToggle,
  onSortChange,
  onClear,
}: FilterControlsProps) {
  return (
    <View style={styles.container}>
      <TextInput
        value={searchTerm}
        onChangeText={onSearchChange}
        placeholder="Search mission name"
        placeholderTextColor="#8fa6bf"
        style={styles.input}
      />

      <View style={styles.rowSpaceBetween}>
        <SectionTitle title="Date Range" />
        <Pressable onPress={onClear}>
          <Text style={styles.clearText}>Clear</Text>
        </Pressable>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        <Chip label="Last 30 days" selected={datePreset === '30d'} onPress={() => onDatePresetChange('30d')} />
        <Chip label="Last year" selected={datePreset === '1y'} onPress={() => onDatePresetChange('1y')} />
        <Chip label="All time" selected={datePreset === 'all'} onPress={() => onDatePresetChange('all')} />
      </ScrollView>

      <SectionTitle title="Status" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        <Chip
          label="Success"
          selected={statuses.includes('success')}
          onPress={() => onStatusToggle('success')}
        />
        <Chip
          label="Failure"
          selected={statuses.includes('failure')}
          onPress={() => onStatusToggle('failure')}
        />
        <Chip
          label="Upcoming"
          selected={statuses.includes('upcoming')}
          onPress={() => onStatusToggle('upcoming')}
        />
      </ScrollView>

      <SectionTitle title={`Sort (${mapSortLabel(sortBy)})`} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        <Chip label="Date: Newest" selected={sortBy === 'date_desc'} onPress={() => onSortChange('date_desc')} />
        <Chip label="Date: Oldest" selected={sortBy === 'date_asc'} onPress={() => onSortChange('date_asc')} />
        <Chip label="Mission: A-Z" selected={sortBy === 'mission_asc'} onPress={() => onSortChange('mission_asc')} />
      </ScrollView>

      <SectionTitle title="Rocket" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {rocketItems.map((rocket) => (
          <Chip
            key={rocket.id}
            label={rocket.label}
            selected={selectedRocketIds.includes(rocket.id)}
            onPress={() => onRocketToggle(rocket.id)}
          />
        ))}
      </ScrollView>

      <SectionTitle title="Launchpad" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {launchpadItems.map((launchpad) => (
          <Chip
            key={launchpad.id}
            label={launchpad.label}
            selected={selectedLaunchpadIds.includes(launchpad.id)}
            onPress={() => onLaunchpadToggle(launchpad.id)}
          />
        ))}
      </ScrollView>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#0f1c2b',
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 4,
  },
  rowSpaceBetween: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  input: {
    backgroundColor: '#0b1622',
    borderWidth: 1,
    borderColor: '#233447',
    color: '#e6eef7',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
  },
  sectionTitle: {
    color: '#9db3c8',
    fontSize: 12,
    marginBottom: 6,
    marginTop: 8,
    fontWeight: '600',
  },
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#315275',
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: '#112033',
  },
  chipSelected: {
    backgroundColor: '#1f5ea0',
    borderColor: '#4f8aca',
  },
  chipText: {
    color: '#abc4dd',
    fontSize: 12,
  },
  chipTextSelected: {
    color: '#eef6ff',
    fontWeight: '600',
  },
  clearText: {
    color: '#75a8de',
    fontSize: 12,
    fontWeight: '600',
  },
});
