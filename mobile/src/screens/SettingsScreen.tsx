import React, { useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../constants/theme';
import { testBackendHealth } from '../services/diagnosisService';
import { DEFAULT_BACKEND_URL } from '../services/storageService';
import { AppSettings, InferenceMode, LanguageCode } from '../types';

interface Props {
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => void;
}

export const SettingsScreen: React.FC<Props> = ({
  settings,
  onUpdateSettings,
}) => {
  const [backendUrl, setBackendUrl] = useState(settings.backendUrl);
  const [geminiApiKey, setGeminiApiKey] = useState(settings.geminiApiKey);
  const [inferenceMode, setInferenceMode] = useState<InferenceMode>(settings.inferenceMode);
  const [language, setLanguage] = useState<LanguageCode>(settings.language);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = () => {
    onUpdateSettings({
      backendUrl: backendUrl.trim() || DEFAULT_BACKEND_URL,
      geminiApiKey: geminiApiKey.trim(),
      inferenceMode,
      language,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    const res = await testBackendHealth(backendUrl);
    setTestResult(res);
    setTesting(false);
  };

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>AI Engine &amp; Settings</Text>
      <Text style={styles.subtitle}>
        Configure inference backend, language, and Gemini Vision AI credentials
      </Text>

      {/* Inference Mode */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>AI Inference Mode</Text>
        {(
          [
            {
              key: 'hybrid',
              title: 'Hybrid Auto (Recommended)',
              desc: 'Uses Backend API (Gemini + TFLite fallback) and switches to Direct Gemini if unreachable.',
            },
            {
              key: 'backend',
              title: 'Backend API Server',
              desc: 'Sends scans to your Flask / Vercel backend (/predict endpoint).',
            },
            {
              key: 'gemini',
              title: 'Direct Gemini Vision AI',
              desc: 'Calls Google Gemini Vision API straight from the phone (requires API key below).',
            },
          ] as { key: InferenceMode; title: string; desc: string }[]
        ).map((opt) => {
          const active = inferenceMode === opt.key;
          return (
            <TouchableOpacity
              key={opt.key}
              style={[styles.radioRow, active && styles.radioRowActive]}
              onPress={() => setInferenceMode(opt.key)}
            >
              <Ionicons
                name={active ? 'radio-button-on' : 'radio-button-off'}
                size={20}
                color={active ? COLORS.primaryMid : COLORS.textMuted}
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.radioTitle}>{opt.title}</Text>
                <Text style={styles.radioDesc}>{opt.desc}</Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Language Toggle */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Diagnosis Output Language</Text>
        <View style={styles.langRow}>
          <TouchableOpacity
            style={[styles.langBtn, language === 'en' && styles.langBtnActive]}
            onPress={() => setLanguage('en')}
          >
            <Text style={[styles.langText, language === 'en' && styles.langTextActive]}>
              🇬🇧 English
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.langBtn, language === 'hi' && styles.langBtnActive]}
            onPress={() => setLanguage('hi')}
          >
            <Text style={[styles.langText, language === 'hi' && styles.langTextActive]}>
              🇮🇳 हिंदी (Hindi)
            </Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.helperText}>
          Hindi mode generates farmer-friendly Hindi/Hinglish treatment plans when using
          Direct Gemini Vision AI.
        </Text>
      </View>

      {/* Backend URL */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Backend Server URL</Text>
        <TextInput
          style={styles.input}
          value={backendUrl}
          onChangeText={setBackendUrl}
          placeholder={DEFAULT_BACKEND_URL}
          placeholderTextColor={COLORS.textMuted}
          autoCapitalize="none"
          autoCorrect={false}
        />
        <View style={styles.presetRow}>
          <TouchableOpacity
            style={styles.presetPill}
            onPress={() => setBackendUrl(DEFAULT_BACKEND_URL)}
          >
            <Text style={styles.presetText}>Use Vercel Cloud</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.presetPill}
            onPress={() => setBackendUrl('http://localhost:5000')}
          >
            <Text style={styles.presetText}>Use Localhost:5000</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.testBtn}
          onPress={handleTest}
          disabled={testing}
        >
          {testing ? (
            <ActivityIndicator size="small" color={COLORS.primaryMid} />
          ) : (
            <Ionicons name="pulse" size={17} color={COLORS.primaryMid} />
          )}
          <Text style={styles.testBtnText}>
            {testing ? 'Testing Connection...' : 'Test Backend Connection'}
          </Text>
        </TouchableOpacity>

        {testResult && (
          <View
            style={[
              styles.statusBox,
              testResult.ok ? styles.statusOk : styles.statusErr,
            ]}
          >
            <Text
              style={[
                styles.statusText,
                { color: testResult.ok ? COLORS.healthyText : COLORS.diseasedText },
              ]}
            >
              {testResult.message}
            </Text>
          </View>
        )}
      </View>

      {/* Gemini Key */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Custom Gemini API Key (Optional)</Text>
        <TextInput
          style={styles.input}
          value={geminiApiKey}
          onChangeText={setGeminiApiKey}
          placeholder="Paste Gemini API key for direct mobile calls..."
          placeholderTextColor={COLORS.textMuted}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
        />
        <Text style={styles.helperText}>
          Stored locally on your device only. Leave blank to use the backend server&apos;s
          built-in AI key.
        </Text>
      </View>

      <TouchableOpacity style={styles.saveBtn} onPress={handleSave} activeOpacity={0.85}>
        <Ionicons name="save-outline" size={18} color={COLORS.white} />
        <Text style={styles.saveBtnText}>
          {savedNotice ? 'Settings Saved ✓' : 'Save Settings'}
        </Text>
      </TouchableOpacity>

      {/* Architecture Summary Card for Interviews */}
      <View style={styles.archCard}>
        <Text style={styles.archTitle}>System Architecture Overview</Text>
        <Text style={styles.archItem}>• Frontend: React Native + Expo SDK (TypeScript)</Text>
        <Text style={styles.archItem}>• Primary AI: Google Gemini Vision (Multi-Crop)</Text>
        <Text style={styles.archItem}>• Fallback AI: MobileNetV2 TFLite CNN (Offline)</Text>
        <Text style={styles.archItem}>• Backend API: Python Flask Serverless (Vercel)</Text>
        <TouchableOpacity
          style={{
            marginTop: 8,
            backgroundColor: 'rgba(255,255,255,0.16)',
            paddingVertical: 10,
            paddingHorizontal: 14,
            borderRadius: RADIUS.pill,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
          }}
          onPress={() =>
            Linking.openURL(
              'https://github.com/yuvrajsingh64/Plant-Disease-Detection-System/raw/main/PlantCare-AI.apk'
            )
          }
          activeOpacity={0.85}
        >
          <Ionicons name="logo-android" size={16} color={COLORS.accentSoft} />
          <Text style={{ color: COLORS.white, fontSize: 13, fontWeight: '700' }}>
            Download Android APK (PlantCare-AI.apk)
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  content: {
    padding: SPACING.lg,
    paddingBottom: 40,
    gap: SPACING.md,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  subtitle: {
    fontSize: 12.5,
    color: COLORS.textLight,
    marginBottom: 4,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
    ...SHADOWS.card,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  radioRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 10,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  radioRowActive: {
    backgroundColor: COLORS.accentTint,
    borderColor: COLORS.primaryLight,
  },
  radioTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  radioDesc: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 2,
    lineHeight: 17,
  },
  langRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  langBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  langBtnActive: {
    backgroundColor: COLORS.accentTint,
    borderColor: COLORS.primaryMid,
  },
  langText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.textMedium,
  },
  langTextActive: {
    color: COLORS.primaryMid,
  },
  input: {
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
    color: COLORS.textDark,
    backgroundColor: '#FAFDFB',
  },
  presetRow: {
    flexDirection: 'row',
    gap: 8,
  },
  presetPill: {
    backgroundColor: COLORS.accentTint,
    borderColor: COLORS.accentSoft,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  presetText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.primaryMid,
  },
  testBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.accentTint,
    borderWidth: 1,
    borderColor: COLORS.accentSoft,
  },
  testBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primaryMid,
  },
  statusBox: {
    padding: 10,
    borderRadius: RADIUS.md,
    borderWidth: 1,
  },
  statusOk: {
    backgroundColor: COLORS.healthyBg,
    borderColor: COLORS.healthyBorder,
  },
  statusErr: {
    backgroundColor: COLORS.diseasedBg,
    borderColor: COLORS.diseasedBorder,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  helperText: {
    fontSize: 11.5,
    color: COLORS.textLight,
    lineHeight: 17,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primaryMid,
    paddingVertical: 15,
    borderRadius: RADIUS.pill,
    ...SHADOWS.card,
  },
  saveBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.white,
  },
  archCard: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    gap: 6,
  },
  archTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.white,
    marginBottom: 2,
  },
  archItem: {
    fontSize: 12.5,
    color: COLORS.accentSoft,
  },
});
