import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../constants/theme';
import { ScanHistoryItem } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { ResultView } from '../components/ResultView';

interface Props {
  history: ScanHistoryItem[];
  onDeleteItem: (id: string) => void;
  onClearAll: () => void;
}

type FilterType = 'all' | 'healthy' | 'diseased';

export const HistoryScreen: React.FC<Props> = ({
  history,
  onDeleteItem,
  onClearAll,
}) => {
  const [filter, setFilter] = useState<FilterType>('all');
  const [query, setQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<ScanHistoryItem | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return history.filter((item) => {
      if (filter === 'healthy' && !item.isHealthy) return false;
      if (filter === 'diseased' && item.isHealthy) return false;
      if (!q) return true;
      return (
        item.plantName.toLowerCase().includes(q) ||
        item.diseaseName.toLowerCase().includes(q)
      );
    });
  }, [history, filter, query]);

  const confirmClear = () => {
    if (Platform.OS === 'web') {
      onClearAll();
      return;
    }
    Alert.alert(
      'Clear Scan History',
      'Delete all saved diagnosis records from this device?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear All', style: 'destructive', onPress: onClearAll },
      ]
    );
  };

  const formatDate = (ts: number) => {
    try {
      return new Date(ts).toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  return (
    <View style={styles.root}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Scan History</Text>
          <Text style={styles.subtitle}>
            {history.length} saved {history.length === 1 ? 'diagnosis' : 'diagnoses'}
          </Text>
        </View>
        {history.length > 0 && (
          <TouchableOpacity style={styles.clearBtn} onPress={confirmClear}>
            <Ionicons name="trash-outline" size={16} color={COLORS.diseasedText} />
            <Text style={styles.clearText}>Clear</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Search & Filter */}
      <View style={styles.controls}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={17} color={COLORS.textLight} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search crop or disease..."
            placeholderTextColor={COLORS.textMuted}
            value={query}
            onChangeText={setQuery}
          />
          {query ? (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={17} color={COLORS.textLight} />
            </TouchableOpacity>
          ) : null}
        </View>

        <View style={styles.filterRow}>
          {(['all', 'healthy', 'diseased'] as FilterType[]).map((f) => {
            const active = filter === f;
            return (
              <TouchableOpacity
                key={f}
                style={[styles.filterChip, active && styles.filterChipActive]}
                onPress={() => setFilter(f)}
              >
                <Text style={[styles.filterText, active && styles.filterTextActive]}>
                  {f === 'all' ? 'All' : f === 'healthy' ? 'Healthy' : 'Diseased'}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* List */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <View style={styles.emptyIcon}>
              <Ionicons name="time-outline" size={38} color={COLORS.primaryLight} />
            </View>
            <Text style={styles.emptyTitle}>No Scan Records Yet</Text>
            <Text style={styles.emptySub}>
              Every leaf you analyze on the Scan tab is automatically saved here for
              quick field reference.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => setSelectedItem(item)}
            activeOpacity={0.85}
          >
            {item.imageUri ? (
              <Image source={{ uri: item.imageUri }} style={styles.thumb} />
            ) : (
              <View style={[styles.thumb, styles.thumbFallback]}>
                <Ionicons name="leaf" size={26} color={COLORS.primaryLight} />
              </View>
            )}

            <View style={styles.cardBody}>
              <View style={styles.cardTop}>
                <Text style={styles.plantName} numberOfLines={1}>
                  {item.plantName}
                </Text>
                <StatusBadge isHealthy={item.isHealthy} />
              </View>
              <Text style={styles.diseaseName} numberOfLines={1}>
                {item.diseaseName}
              </Text>
              <View style={styles.cardBottom}>
                <Text style={styles.metaText}>
                  {item.confidence.toFixed(1)}% confidence · {formatDate(item.timestamp)}
                </Text>
                <TouchableOpacity
                  onPress={() => onDeleteItem(item.id)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Ionicons name="trash-outline" size={16} color={COLORS.textMuted} />
                </TouchableOpacity>
              </View>
            </View>
          </TouchableOpacity>
        )}
      />

      {/* Detail Modal */}
      <Modal
        visible={!!selectedItem}
        animationType="slide"
        onRequestClose={() => setSelectedItem(null)}
      >
        <View style={styles.modalRoot}>
          <View style={styles.modalHeader}>
            <TouchableOpacity
              onPress={() => setSelectedItem(null)}
              style={styles.modalCloseBtn}
            >
              <Ionicons name="arrow-back" size={22} color={COLORS.textDark} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Saved Diagnosis</Text>
            <View style={{ width: 36 }} />
          </View>
          {selectedItem && (
            <ResultView
              result={selectedItem.result}
              imageUri={selectedItem.imageUri}
              onScanAnother={() => setSelectedItem(null)}
              actionLabel="Back to History"
            />
          )}
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.sm,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  subtitle: {
    fontSize: 12.5,
    color: COLORS.textLight,
    marginTop: 2,
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.diseasedBg,
    borderColor: COLORS.diseasedBorder,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  clearText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.diseasedText,
  },
  controls: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    height: 42,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textDark,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterChipActive: {
    backgroundColor: COLORS.primaryMid,
    borderColor: COLORS.primaryMid,
  },
  filterText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textMedium,
  },
  filterTextActive: {
    color: COLORS.white,
  },
  listContent: {
    padding: SPACING.lg,
    paddingTop: SPACING.sm,
    gap: SPACING.md,
    flexGrow: 1,
  },
  card: {
    flexDirection: 'row',
    gap: SPACING.md,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    ...SHADOWS.card,
  },
  thumb: {
    width: 72,
    height: 72,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.accentTint,
  },
  thumbFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {
    flex: 1,
    gap: 4,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  plantName: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textMedium,
    flex: 1,
  },
  diseaseName: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  cardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
  },
  metaText: {
    fontSize: 11.5,
    color: COLORS.textLight,
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 28,
    gap: 10,
  },
  emptyIcon: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  emptySub: {
    fontSize: 13.5,
    color: COLORS.textLight,
    textAlign: 'center',
    lineHeight: 20,
  },
  modalRoot: {
    flex: 1,
    backgroundColor: COLORS.bg,
    paddingTop: Platform.OS === 'ios' ? 44 : 12,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.card,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.accentTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textDark,
  },
});
