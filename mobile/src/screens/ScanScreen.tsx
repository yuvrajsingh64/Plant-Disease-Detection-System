import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Asset } from 'expo-asset';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../constants/theme';
import { SAMPLE_CROPS } from '../data/samples';
import { analyzePlantImage } from '../services/diagnosisService';
import {
  AppSettings,
  DiagnosisResult,
  SampleCropItem,
  ScanHistoryItem,
} from '../types';
import { ResultView } from '../components/ResultView';

interface Props {
  settings: AppSettings;
  history: ScanHistoryItem[];
  onScanComplete: (item: ScanHistoryItem) => void;
  onOpenSettings: () => void;
}

export const ScanScreen: React.FC<Props> = ({
  settings,
  history,
  onScanComplete,
  onOpenSettings,
}) => {
  const [selectedUri, setSelectedUri] = useState<string>('');
  const [selectedBase64, setSelectedBase64] = useState<string | null>(null);
  const [selectedLabel, setSelectedLabel] = useState<string>('');
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [activeResult, setActiveResult] = useState<DiagnosisResult | null>(null);
  const [resultModalVisible, setResultModalVisible] = useState<boolean>(false);

  const healthyCount = history.filter((h) => h.isHealthy).length;
  const diseasedCount = history.filter((h) => !h.isHealthy).length;

  const pickFromCamera = async () => {
    setErrorMsg('');
    if (Platform.OS === 'web') {
      // On web, launchImageLibraryAsync works reliably across browsers
      return pickFromGallery();
    }

    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        'Camera Permission Needed',
        'Please allow camera access in your device settings to capture leaf photos.'
      );
      return;
    }

    const res = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.85,
      base64: true,
    });

    if (!res.canceled && res.assets?.[0]) {
      const asset = res.assets[0];
      setSelectedUri(asset.uri);
      setSelectedBase64(asset.base64 || null);
      setSelectedLabel('Camera Capture');
    }
  };

  const pickFromGallery = async () => {
    setErrorMsg('');
    if (Platform.OS !== 'web') {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert(
          'Gallery Permission Needed',
          'Please allow photo library access to pick a leaf photo.'
        );
        return;
      }
    }

    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.85,
      base64: true,
    });

    if (!res.canceled && res.assets?.[0]) {
      const asset = res.assets[0];
      setSelectedUri(asset.uri);
      setSelectedBase64(asset.base64 || null);
      setSelectedLabel(asset.fileName || 'Gallery Photo');
    }
  };

  const selectSample = async (sample: SampleCropItem) => {
    setErrorMsg('');
    try {
      const loaded = Asset.fromModule(sample.asset);
      await loaded.downloadAsync();
      const resolvedUri = loaded.localUri || loaded.uri;
      setSelectedUri(resolvedUri);
      setSelectedBase64(null);
      setSelectedLabel(`Sample: ${sample.label}`);
    } catch (e: any) {
      setErrorMsg(e?.message || 'Failed to load sample crop image.');
    }
  };

  const runDiagnosis = async () => {
    if (!selectedUri) {
      setErrorMsg('Please capture or choose a plant leaf image first.');
      return;
    }
    setAnalyzing(true);
    setErrorMsg('');

    try {
      const result = await analyzePlantImage(selectedUri, settings, selectedBase64);
      if (!result.success || !result.predictions?.length) {
        throw new Error(result.error || 'Could not diagnose this image.');
      }

      const top = result.predictions[0];
      const historyItem: ScanHistoryItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: Date.now(),
        imageUri: result.image_url || selectedUri,
        plantName: top.plant_name,
        diseaseName: top.disease_name,
        isHealthy: top.is_healthy,
        confidence: Number(top.confidence) || 0,
        engine: result.engine || 'Vision AI',
        result,
      };

      onScanComplete(historyItem);
      setActiveResult(result);
      setResultModalVisible(true);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Diagnosis failed. Check your connection or Settings.');
    } finally {
      setAnalyzing(false);
    }
  };

  const clearSelection = () => {
    setSelectedUri('');
    setSelectedBase64(null);
    setSelectedLabel('');
    setErrorMsg('');
  };

  const modeLabel =
    settings.inferenceMode === 'hybrid'
      ? 'Hybrid AI'
      : settings.inferenceMode === 'gemini'
      ? 'Gemini Direct'
      : 'Backend API';

  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Hero Header */}
        <View style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <View style={styles.brandRow}>
              <View style={styles.logoCircle}>
                <Text style={styles.logoEmoji}>🌿</Text>
              </View>
              <View>
                <Text style={styles.heroTitle}>PlantCare AI</Text>
                <Text style={styles.heroSubtitle}>Instant Multi-Crop Leaf Diagnosis</Text>
              </View>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              {Platform.OS === 'web' && (
                <TouchableOpacity
                  style={styles.modeChip}
                  onPress={() =>
                    Linking.openURL(
                      'https://github.com/yuvrajsingh64/Plant-Disease-Detection-System/raw/main/PlantCare-AI.apk'
                    )
                  }
                  activeOpacity={0.8}
                >
                  <Ionicons name="download-outline" size={13} color={COLORS.accentSoft} />
                  <Text style={styles.modeChipText}>APK</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={styles.modeChip}
                onPress={onOpenSettings}
                activeOpacity={0.8}
              >
                <Ionicons name="sparkles" size={13} color={COLORS.accentSoft} />
                <Text style={styles.modeChipText}>{modeLabel}</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Stats Strip */}
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statNum}>{history.length}</Text>
              <Text style={styles.statLabel}>Total Scans</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statNum}>{healthyCount}</Text>
              <Text style={styles.statLabel}>Healthy</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statNum}>{diseasedCount}</Text>
              <Text style={styles.statLabel}>Diseased</Text>
            </View>
          </View>
        </View>

        {/* Scanner Card */}
        <View style={styles.scanCard}>
          <Text style={styles.sectionTitle}>Scan Leaf or Crop</Text>
          <Text style={styles.sectionSubtitle}>
            Supports Rice/Paddy, Wheat, Tomato, Potato, Corn, Sunflower, Apple, Mango &amp; more
          </Text>

          {selectedUri ? (
            <View style={styles.previewBox}>
              <Image source={{ uri: selectedUri }} style={styles.previewImg} />
              <TouchableOpacity style={styles.removeBtn} onPress={clearSelection}>
                <Ionicons name="close" size={18} color={COLORS.white} />
              </TouchableOpacity>
              <View style={styles.previewMeta}>
                <Ionicons name="image-outline" size={15} color={COLORS.primaryMid} />
                <Text style={styles.previewMetaText} numberOfLines={1}>
                  {selectedLabel || 'Selected Leaf'}
                </Text>
              </View>
            </View>
          ) : (
            <View style={styles.emptyDrop}>
              <View style={styles.emptyIconCircle}>
                <Ionicons name="scan-outline" size={34} color={COLORS.primaryMid} />
              </View>
              <Text style={styles.emptyTitle}>Capture or Upload a Plant Photo</Text>
              <Text style={styles.emptyDesc}>
                Hold camera steady 15–20 cm from the leaf in natural daylight
              </Text>
            </View>
          )}

          {/* Camera & Gallery Action Buttons */}
          <View style={styles.pickRow}>
            <TouchableOpacity
              style={styles.pickBtnSecondary}
              onPress={pickFromCamera}
              activeOpacity={0.85}
            >
              <Ionicons name="camera" size={20} color={COLORS.primaryMid} />
              <Text style={styles.pickBtnSecondaryText}>Take Photo</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.pickBtnSecondary}
              onPress={pickFromGallery}
              activeOpacity={0.85}
            >
              <Ionicons name="images" size={20} color={COLORS.primaryMid} />
              <Text style={styles.pickBtnSecondaryText}>Gallery</Text>
            </TouchableOpacity>
          </View>

          {errorMsg ? (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={18} color={COLORS.diseasedText} />
              <Text style={styles.errorText}>{errorMsg}</Text>
            </View>
          ) : null}

          <TouchableOpacity
            style={[
              styles.analyzeBtn,
              (!selectedUri || analyzing) && styles.analyzeBtnDisabled,
            ]}
            onPress={runDiagnosis}
            disabled={!selectedUri || analyzing}
            activeOpacity={0.85}
          >
            {analyzing ? (
              <>
                <ActivityIndicator color={COLORS.white} size="small" />
                <Text style={styles.analyzeBtnText}>Analyzing with AI...</Text>
              </>
            ) : (
              <>
                <Ionicons name="flask" size={20} color={COLORS.white} />
                <Text style={styles.analyzeBtnText}>Analyze Leaf Now</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Quick-Test Samples */}
        <View style={styles.samplesSection}>
          <Text style={styles.samplesTitle}>Quick-Test Samples (1-Tap Demo)</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.samplesScroll}
          >
            {SAMPLE_CROPS.map((item) => {
              const isSelected = selectedLabel === `Sample: ${item.label}`;
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.sampleCard, isSelected && styles.sampleCardActive]}
                  onPress={() => selectSample(item)}
                  activeOpacity={0.85}
                >
                  <Image source={item.asset} style={styles.sampleThumb} />
                  <View style={styles.sampleInfo}>
                    <Text style={styles.sampleName} numberOfLines={1}>
                      {item.emoji} {item.label}
                    </Text>
                    <Text style={styles.sampleSub} numberOfLines={1}>
                      {item.subtitle}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </ScrollView>

      {/* Full Diagnosis Result Modal */}
      <Modal
        visible={resultModalVisible && !!activeResult}
        animationType="slide"
        onRequestClose={() => setResultModalVisible(false)}
      >
        <View style={styles.modalRoot}>
          <View style={styles.modalHeader}>
            <TouchableOpacity
              onPress={() => setResultModalVisible(false)}
              style={styles.modalCloseBtn}
            >
              <Ionicons name="arrow-back" size={22} color={COLORS.textDark} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Diagnosis Report</Text>
            <View style={{ width: 36 }} />
          </View>
          {activeResult && (
            <ResultView
              result={activeResult}
              imageUri={selectedUri}
              onScanAnother={() => {
                setResultModalVisible(false);
                clearSelection();
              }}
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
  scroll: {
    flex: 1,
  },
  content: {
    padding: SPACING.lg,
    paddingBottom: 32,
    gap: SPACING.lg,
  },
  heroCard: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    ...SHADOWS.elevated,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  logoCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoEmoji: {
    fontSize: 22,
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.white,
  },
  heroSubtitle: {
    fontSize: 12,
    color: COLORS.accentSoft,
    fontWeight: '500',
  },
  modeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  modeChipText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.white,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.11)',
    borderRadius: RADIUS.md,
    marginTop: SPACING.lg,
    paddingVertical: 10,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statNum: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.white,
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.accentSoft,
    fontWeight: '600',
  },
  statDivider: {
    width: 1,
    height: 26,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  scanCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: SPACING.md,
    ...SHADOWS.card,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  sectionSubtitle: {
    fontSize: 12.5,
    color: COLORS.textLight,
    marginTop: -6,
    lineHeight: 18,
  },
  emptyDrop: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: COLORS.accent,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.accentTint,
    paddingVertical: 26,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    gap: 8,
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textDark,
    textAlign: 'center',
  },
  emptyDesc: {
    fontSize: 12.5,
    color: COLORS.textLight,
    textAlign: 'center',
    lineHeight: 18,
  },
  previewBox: {
    position: 'relative',
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: '#0E1C14',
  },
  previewImg: {
    width: '100%',
    height: 230,
    resizeMode: 'cover',
  },
  removeBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.accentTint,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  previewMetaText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.primaryMid,
    flex: 1,
  },
  pickRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  pickBtnSecondary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.accentTint,
    borderWidth: 1.5,
    borderColor: COLORS.accentSoft,
  },
  pickBtnSecondaryText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primaryMid,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.diseasedBg,
    borderColor: COLORS.diseasedBorder,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
  },
  errorText: {
    flex: 1,
    fontSize: 12.5,
    color: COLORS.diseasedText,
    fontWeight: '600',
  },
  analyzeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primaryMid,
    paddingVertical: 15,
    borderRadius: RADIUS.pill,
    ...SHADOWS.card,
  },
  analyzeBtnDisabled: {
    backgroundColor: '#A3B5AA',
  },
  analyzeBtnText: {
    fontSize: 15.5,
    fontWeight: '800',
    color: COLORS.white,
  },
  samplesSection: {
    gap: SPACING.sm,
  },
  samplesTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  samplesScroll: {
    gap: SPACING.md,
    paddingVertical: 4,
  },
  sampleCard: {
    width: 136,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    overflow: 'hidden',
    ...SHADOWS.card,
  },
  sampleCardActive: {
    borderColor: COLORS.primaryMid,
    backgroundColor: COLORS.accentTint,
  },
  sampleThumb: {
    width: '100%',
    height: 86,
    resizeMode: 'cover',
  },
  sampleInfo: {
    padding: 8,
  },
  sampleName: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  sampleSub: {
    fontSize: 11,
    color: COLORS.textLight,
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
});
