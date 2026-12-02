import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppSettings, ScanHistoryItem } from '../types';

const HISTORY_KEY = '@plantcare_scan_history_v1';
const SETTINGS_KEY = '@plantcare_settings_v1';

export const DEFAULT_BACKEND_URL = 'https://plant-disease-detection-three-blush.vercel.app';

export const DEFAULT_SETTINGS: AppSettings = {
  backendUrl: DEFAULT_BACKEND_URL,
  geminiApiKey: '',
  inferenceMode: 'hybrid',
  language: 'en',
};

export async function loadSettings(): Promise<AppSettings> {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export async function loadHistory(): Promise<ScanHistoryItem[]> {
  try {
    const raw = await AsyncStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function addHistoryItem(item: ScanHistoryItem): Promise<ScanHistoryItem[]> {
  const existing = await loadHistory();
  const updated = [item, ...existing].slice(0, 40);
  try {
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  } catch {
    // If imageUri is a huge base64 string and storage quota is hit, strip embedded data URLs on older items
    const compact = updated.map((entry, idx) =>
      idx > 5 && entry.imageUri.startsWith('data:')
        ? { ...entry, imageUri: '' }
        : entry
    );
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(compact));
    return compact;
  }
  return updated;
}

export async function deleteHistoryItem(id: string): Promise<ScanHistoryItem[]> {
  const existing = await loadHistory();
  const updated = existing.filter((x) => x.id !== id);
  await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  return updated;
}

export async function clearAllHistory(): Promise<void> {
  await AsyncStorage.removeItem(HISTORY_KEY);
}
