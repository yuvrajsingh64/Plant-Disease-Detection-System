import React, { useState } from 'react';
import {
  Image,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../constants/theme';
import { DiagnosisResult } from '../types';
import { PredictionBar } from './PredictionBar';
import { StatusBadge } from './StatusBadge';

interface Props {
  result: DiagnosisResult;
  imageUri: string;
  onScanAnother?: () => void;
  actionLabel?: string;
}

type DetailTab = 'overview' | 'prevention' | 'chemical' | 'organic';

export const ResultView: React.FC<Props> = ({
  result,
  imageUri,
  onScanAnother,
  actionLabel = 'Scan Another Plant',
}) => {
  const [activeTab, setActiveTab] = useState<DetailTab>('overview');

  const top = result.predictions?.[0];
  if (!top) return null;

  const isReliable = result.is_reliable !== false;
  const info = result.disease_info || { description: '', prevention: [] };
  const displayUri = imageUri || result.image_url || '';

  const handleShare = async () => {
    const preventionText = (info.prevention || []).map((p) => `• ${p}`).join('\n');
    const chemText = (info.chemical_remedies || []).map((c) => `• ${c}`).join('\n');
    const orgText = (info.organic_remedies || []).map((o) => `• ${o}`).join('\n');

    const msg = [
      `🌿 PlantCare AI — Diagnosis Report`,
      `Crop / Plant: ${top.plant_name}`,
      `Condition: ${top.disease_name} (${top.is_healthy ? 'Healthy' : 'Diseased'})`,
      `Confidence: ${Number(top.confidence).toFixed(1)}%`,
      `AI Engine: ${result.engine || 'Vision AI'}`,
      '',
      `📋 Description:\n${info.description || 'N/A'}`,
      preventionText ? `\n🛡️ Prevention:\n${preventionText}` : '',
      chemText ? `\n🧪 Chemical Treatment:\n${chemText}` : '',
      orgText ? `\n🌿 Organic Remedies:\n${orgText}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await Share.share({ message: msg, title: 'PlantCare AI Diagnosis Report' });
    } catch {
      // User dismissed share sheet
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Warning / Inconclusive Banner */}
      {(!isReliable || result.warning) && (
        <View style={styles.warningCard}>
          <Ionicons name="warning" size={22} color={COLORS.warningText} />
          <View style={{ flex: 1 }}>
            <Text style={styles.warningTitle}>Diagnostic Note</Text>
            <Text style={styles.warningText}>
              {result.warning ||
                'Confidence is moderate. For highest accuracy, capture a well-lit close-up of the affected leaf.'}
            </Text>
          </View>
        </View>
      )}

      {/* Primary Summary Card */}
      <View style={styles.card}>
        <View style={styles.topRow}>
          {displayUri ? (
            <Image source={{ uri: displayUri }} style={styles.leafImage} />
          ) : (
            <View style={[styles.leafImage, styles.placeholderImg]}>
              <Ionicons name="leaf" size={38} color={COLORS.primaryLight} />
            </View>
          )}

          <View style={styles.summaryRight}>
            <View style={styles.badgeRow}>
              <StatusBadge isHealthy={top.is_healthy} isReliable={isReliable} />
            </View>
            <Text style={styles.plantName}>{top.plant_name}</Text>
            <Text style={styles.diseaseName}>{top.disease_name}</Text>
            <View style={styles.enginePill}>
              <Ionicons name="sparkles" size={12} color={COLORS.primaryMid} />
              <Text style={styles.engineText} numberOfLines={1}>
                {result.engine || 'Vision AI'}
              </Text>
            </View>
          </View>
        </View>

        <PredictionBar prediction={top} rank={1} isPrimary />

        {/* Top Predictions Breakdown */}
        {result.predictions.length > 1 && (
          <View style={styles.topList}>
            <Text style={styles.sectionLabel}>Top Predictions</Text>
            {result.predictions.slice(0, 3).map((pred, idx) => (
              <PredictionBar key={`${pred.plant_name}-${idx}`} prediction={pred} rank={idx + 1} />
            ))}
          </View>
        )}
      </View>

      {/* Detailed Care & Remedies Tabs */}
      <View style={styles.card}>
        <Text style={styles.cardHeading}>Diagnosis & Treatment Plan</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabBar}
        >
          {(
            [
              { key: 'overview', label: 'Overview', icon: 'document-text-outline' },
              { key: 'prevention', label: 'Prevention', icon: 'shield-checkmark-outline' },
              { key: 'chemical', label: 'Chemical', icon: 'flask-outline' },
              { key: 'organic', label: 'Organic', icon: 'leaf-outline' },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                style={[styles.tabPill, active && styles.tabPillActive]}
                onPress={() => setActiveTab(tab.key)}
                activeOpacity={0.8}
              >
                <Ionicons
                  name={tab.icon}
                  size={15}
                  color={active ? COLORS.white : COLORS.primaryMid}
                />
                <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {activeTab === 'overview' && (
          <View style={styles.tabBody}>
            <Text style={styles.bodyText}>
              {info.description || 'No detailed description available for this diagnosis.'}
            </Text>
          </View>
        )}

        {activeTab === 'prevention' && (
          <View style={styles.tabBody}>
            {(info.prevention || []).length > 0 ? (
              info.prevention.map((tip, i) => (
                <View key={i} style={styles.bulletRow}>
                  <Ionicons name="checkmark-circle" size={18} color={COLORS.primaryLight} />
                  <Text style={styles.bulletText}>{tip}</Text>
                </View>
              ))
            ) : (
              <Text style={styles.bodyText}>Maintain good crop hygiene and airflow.</Text>
            )}
          </View>
        )}

        {activeTab === 'chemical' && (
          <View style={[styles.tabBody, styles.chemicalBox]}>
            {(info.chemical_remedies || []).length > 0 ? (
              info.chemical_remedies!.map((rem, i) => (
                <View key={i} style={styles.bulletRow}>
                  <Ionicons name="flask" size={17} color={COLORS.chemicalText} />
                  <Text style={styles.bulletText}>{rem}</Text>
                </View>
              ))
            ) : (
              <Text style={styles.bodyText}>
                No chemical fungicide required unless local disease pressure is high.
              </Text>
            )}
          </View>
        )}

        {activeTab === 'organic' && (
          <View style={[styles.tabBody, styles.organicBox]}>
            {(info.organic_remedies || []).length > 0 ? (
              info.organic_remedies!.map((rem, i) => (
                <View key={i} style={styles.bulletRow}>
                  <Ionicons name="leaf" size={17} color={COLORS.organicText} />
                  <Text style={styles.bulletText}>{rem}</Text>
                </View>
              ))
            ) : (
              <Text style={styles.bodyText}>
                Use neem oil spray (3000 ppm) and compost tea for organic protection.
              </Text>
            )}
          </View>
        )}
      </View>

      {/* Actions */}
      <View style={styles.actionRow}>
        <TouchableOpacity style={styles.shareBtn} onPress={handleShare} activeOpacity={0.85}>
          <Ionicons name="share-social-outline" size={18} color={COLORS.primaryMid} />
          <Text style={styles.shareBtnText}>Share Report</Text>
        </TouchableOpacity>

        {onScanAnother && (
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={onScanAnother}
            activeOpacity={0.85}
          >
            <Ionicons name="camera-outline" size={18} color={COLORS.white} />
            <Text style={styles.primaryBtnText}>{actionLabel}</Text>
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.disclaimer}>
        Disclaimer: AI-generated agricultural guidance. Consult your local agricultural
        extension officer before applying high-dose chemical pesticides.
      </Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  content: {
    padding: SPACING.lg,
    paddingBottom: 40,
    gap: SPACING.lg,
  },
  warningCard: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: COLORS.warningBg,
    borderColor: COLORS.warningBorder,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
  },
  warningTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.warningText,
    marginBottom: 2,
  },
  warningText: {
    fontSize: 12.5,
    color: COLORS.warningText,
    lineHeight: 18,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  topRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    alignItems: 'center',
  },
  leafImage: {
    width: 104,
    height: 104,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.accentTint,
  },
  placeholderImg: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  summaryRight: {
    flex: 1,
    gap: 4,
  },
  badgeRow: {
    flexDirection: 'row',
  },
  plantName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textMedium,
    marginTop: 2,
  },
  diseaseName: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  enginePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    backgroundColor: COLORS.accentTint,
    borderColor: COLORS.accentSoft,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
    marginTop: 2,
  },
  engineText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primaryMid,
    maxWidth: 170,
  },
  topList: {
    marginTop: SPACING.lg,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textMedium,
    marginBottom: 6,
  },
  cardHeading: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textDark,
    marginBottom: SPACING.md,
  },
  tabBar: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: SPACING.md,
  },
  tabPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accentTint,
    borderWidth: 1,
    borderColor: COLORS.accentSoft,
  },
  tabPillActive: {
    backgroundColor: COLORS.primaryMid,
    borderColor: COLORS.primaryMid,
  },
  tabLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.primaryMid,
  },
  tabLabelActive: {
    color: COLORS.white,
  },
  tabBody: {
    gap: 10,
    paddingTop: 4,
  },
  chemicalBox: {
    backgroundColor: COLORS.chemicalBg,
    borderColor: COLORS.chemicalBorder,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
  },
  organicBox: {
    backgroundColor: COLORS.organicBg,
    borderColor: COLORS.organicBorder,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
  },
  bodyText: {
    fontSize: 14,
    lineHeight: 22,
    color: COLORS.textMedium,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  bulletText: {
    flex: 1,
    fontSize: 13.5,
    lineHeight: 20,
    color: COLORS.textDark,
  },
  actionRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  shareBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.primaryMid,
  },
  shareBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primaryMid,
  },
  primaryBtn: {
    flex: 1.3,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.primaryMid,
    ...SHADOWS.card,
  },
  primaryBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.white,
  },
  disclaimer: {
    fontSize: 11.5,
    color: COLORS.textLight,
    textAlign: 'center',
    lineHeight: 17,
    paddingHorizontal: SPACING.sm,
  },
});
