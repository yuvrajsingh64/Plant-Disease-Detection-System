import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../constants/theme';
import { CROP_GUIDE_DATA } from '../data/cropGuide';
import { CropGuideEntry } from '../types';

export const CropGuideScreen: React.FC = () => {
  const [query, setQuery] = useState('');
  const [selectedCrop, setSelectedCrop] = useState<CropGuideEntry | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CROP_GUIDE_DATA;
    return CROP_GUIDE_DATA.filter(
      (crop) =>
        crop.cropName.toLowerCase().includes(q) ||
        crop.hindiName.includes(q) ||
        crop.category.toLowerCase().includes(q) ||
        crop.diseases.some((d) => d.name.toLowerCase().includes(q))
    );
  }, [query]);

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.title}>Crop Pathology Guide</Text>
        <Text style={styles.subtitle}>
          Offline agricultural handbook · Symptoms, Prevention &amp; Remedies
        </Text>
      </View>

      <View style={styles.searchWrap}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={17} color={COLORS.textLight} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search crop (e.g. Rice, Tomato, Rust)..."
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
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => setSelectedCrop(item)}
            activeOpacity={0.85}
          >
            <View style={styles.emojiBox}>
              <Text style={styles.emoji}>{item.emoji}</Text>
            </View>
            <View style={styles.cardBody}>
              <View style={styles.cardTop}>
                <Text style={styles.cropName}>
                  {item.cropName} ({item.hindiName})
                </Text>
                <View style={styles.catBadge}>
                  <Text style={styles.catText}>{item.category}</Text>
                </View>
              </View>
              <Text style={styles.summary} numberOfLines={2}>
                {item.summary}
              </Text>
              <Text style={styles.diseaseCount}>
                {item.diseases.length} documented{' '}
                {item.diseases.length === 1 ? 'disease' : 'diseases'} · Tap to view →
              </Text>
            </View>
          </TouchableOpacity>
        )}
      />

      {/* Crop Details Modal */}
      <Modal
        visible={!!selectedCrop}
        animationType="slide"
        onRequestClose={() => setSelectedCrop(null)}
      >
        <View style={styles.modalRoot}>
          <View style={styles.modalHeader}>
            <TouchableOpacity
              onPress={() => setSelectedCrop(null)}
              style={styles.modalCloseBtn}
            >
              <Ionicons name="arrow-back" size={22} color={COLORS.textDark} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>
              {selectedCrop?.emoji} {selectedCrop?.cropName}
            </Text>
            <View style={{ width: 36 }} />
          </View>

          {selectedCrop && (
            <ScrollView
              contentContainerStyle={styles.modalContent}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.introCard}>
                <Text style={styles.introTitle}>
                  {selectedCrop.cropName} ({selectedCrop.hindiName})
                </Text>
                <Text style={styles.introText}>{selectedCrop.summary}</Text>
              </View>

              {selectedCrop.diseases.map((d, idx) => (
                <View key={idx} style={styles.diseaseCard}>
                  <View style={styles.diseaseTop}>
                    <Text style={styles.diseaseTitle}>{d.name}</Text>
                    <View
                      style={[
                        styles.sevBadge,
                        d.severity === 'High' ? styles.sevHigh : styles.sevMod,
                      ]}
                    >
                      <Text
                        style={[
                          styles.sevText,
                          d.severity === 'High'
                            ? styles.sevHighText
                            : styles.sevModText,
                        ]}
                      >
                        {d.severity} Risk
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.pathogen}>Pathogen: {d.pathogen}</Text>

                  <Text style={styles.subHead}>Visual Symptoms</Text>
                  <Text style={styles.bodyCopy}>{d.symptoms}</Text>

                  <Text style={styles.subHead}>Prevention</Text>
                  {d.prevention.map((p, i) => (
                    <View key={i} style={styles.bulletRow}>
                      <Ionicons
                        name="checkmark-circle"
                        size={16}
                        color={COLORS.primaryLight}
                      />
                      <Text style={styles.bulletText}>{p}</Text>
                    </View>
                  ))}

                  <View style={styles.treatBox}>
                    <Text style={styles.treatHead}>Recommended Treatment</Text>
                    <Text style={styles.treatCopy}>{d.treatment}</Text>
                  </View>
                </View>
              ))}
            </ScrollView>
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
  searchWrap: {
    paddingHorizontal: SPACING.lg,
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
  listContent: {
    padding: SPACING.lg,
    paddingTop: SPACING.sm,
    gap: SPACING.md,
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
  emojiBox: {
    width: 56,
    height: 56,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.accentTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 28,
  },
  cardBody: {
    flex: 1,
    gap: 4,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  cropName: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textDark,
    flex: 1,
  },
  catBadge: {
    backgroundColor: COLORS.accentSoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  catText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: COLORS.primaryMid,
  },
  summary: {
    fontSize: 12.5,
    color: COLORS.textLight,
    lineHeight: 18,
  },
  diseaseCount: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.primaryLight,
    marginTop: 2,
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
  modalContent: {
    padding: SPACING.lg,
    gap: SPACING.lg,
    paddingBottom: 40,
  },
  introCard: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
  },
  introTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.white,
    marginBottom: 6,
  },
  introText: {
    fontSize: 13.5,
    color: COLORS.accentSoft,
    lineHeight: 20,
  },
  diseaseCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
    ...SHADOWS.card,
  },
  diseaseTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  diseaseTitle: {
    fontSize: 16.5,
    fontWeight: '800',
    color: COLORS.textDark,
    flex: 1,
  },
  sevBadge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  sevHigh: {
    backgroundColor: COLORS.diseasedBg,
  },
  sevMod: {
    backgroundColor: COLORS.warningBg,
  },
  sevText: {
    fontSize: 11,
    fontWeight: '800',
  },
  sevHighText: {
    color: COLORS.diseasedText,
  },
  sevModText: {
    color: COLORS.warningText,
  },
  pathogen: {
    fontSize: 12,
    fontStyle: 'italic',
    color: COLORS.textLight,
  },
  subHead: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.primaryMid,
    marginTop: 4,
  },
  bodyCopy: {
    fontSize: 13.5,
    color: COLORS.textMedium,
    lineHeight: 20,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 7,
  },
  bulletText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.textDark,
    lineHeight: 19,
  },
  treatBox: {
    marginTop: 6,
    backgroundColor: COLORS.organicBg,
    borderColor: COLORS.organicBorder,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
  },
  treatHead: {
    fontSize: 12.5,
    fontWeight: '800',
    color: COLORS.organicText,
    marginBottom: 4,
  },
  treatCopy: {
    fontSize: 13,
    color: COLORS.textDark,
    lineHeight: 19,
  },
});
