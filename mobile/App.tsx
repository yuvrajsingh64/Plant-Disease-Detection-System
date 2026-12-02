import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from './src/constants/theme';
import {
  addHistoryItem,
  clearAllHistory,
  DEFAULT_SETTINGS,
  deleteHistoryItem,
  loadHistory,
  loadSettings,
  saveSettings,
} from './src/services/storageService';
import { AppSettings, ScanHistoryItem } from './src/types';
import { ScanScreen } from './src/screens/ScanScreen';
import { HistoryScreen } from './src/screens/HistoryScreen';
import { CropGuideScreen } from './src/screens/CropGuideScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';

type TabKey = 'scan' | 'history' | 'guide' | 'settings';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('scan');
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [history, setHistory] = useState<ScanHistoryItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      const [loadedSettings, loadedHistory] = await Promise.all([
        loadSettings(),
        loadHistory(),
      ]);
      setSettings(loadedSettings);
      setHistory(loadedHistory);
      setReady(true);
    })();
  }, []);

  const handleScanComplete = async (item: ScanHistoryItem) => {
    const updated = await addHistoryItem(item);
    setHistory(updated);
  };

  const handleDeleteItem = async (id: string) => {
    const updated = await deleteHistoryItem(id);
    setHistory(updated);
  };

  const handleClearAll = async () => {
    await clearAllHistory();
    setHistory([]);
  };

  const handleUpdateSettings = async (next: AppSettings) => {
    setSettings(next);
    await saveSettings(next);
  };

  if (!ready) {
    return (
      <SafeAreaProvider>
        <View style={styles.splash}>
          <Text style={{ fontSize: 44 }}>🌿</Text>
          <ActivityIndicator size="large" color={COLORS.primaryMid} style={{ marginTop: 16 }} />
          <Text style={styles.splashText}>Loading PlantCare AI...</Text>
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <StatusBar style="dark" />

        {/* Screen Content */}
        <View style={styles.body}>
          {activeTab === 'scan' && (
            <ScanScreen
              settings={settings}
              history={history}
              onScanComplete={handleScanComplete}
              onOpenSettings={() => setActiveTab('settings')}
            />
          )}
          {activeTab === 'history' && (
            <HistoryScreen
              history={history}
              onDeleteItem={handleDeleteItem}
              onClearAll={handleClearAll}
            />
          )}
          {activeTab === 'guide' && <CropGuideScreen />}
          {activeTab === 'settings' && (
            <SettingsScreen
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
            />
          )}
        </View>

        {/* Bottom Navigation Bar */}
        <View style={styles.tabBar}>
          {(
            [
              { key: 'scan', label: 'Scan', icon: 'scan-circle', iconOutline: 'scan-circle-outline' },
              { key: 'history', label: 'History', icon: 'time', iconOutline: 'time-outline' },
              { key: 'guide', label: 'Guide', icon: 'book', iconOutline: 'book-outline' },
              { key: 'settings', label: 'Settings', icon: 'settings', iconOutline: 'settings-outline' },
            ] as const
          ).map((tab) => {
            const focused = activeTab === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                style={styles.tabItem}
                onPress={() => setActiveTab(tab.key)}
                activeOpacity={0.75}
              >
                <View style={[styles.tabIconWrap, focused && styles.tabIconWrapActive]}>
                  <Ionicons
                    name={focused ? tab.icon : tab.iconOutline}
                    size={22}
                    color={focused ? COLORS.primaryMid : COLORS.textLight}
                  />
                </View>
                <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  splash: {
    flex: 1,
    backgroundColor: COLORS.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  splashText: {
    marginTop: 10,
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.primaryMid,
  },
  body: {
    flex: 1,
    maxWidth: Platform.OS === 'web' ? 540 : undefined,
    width: '100%',
    alignSelf: 'center',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingVertical: 6,
    paddingHorizontal: 8,
    maxWidth: Platform.OS === 'web' ? 540 : undefined,
    width: '100%',
    alignSelf: 'center',
    ...SHADOWS.card,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  tabIconWrap: {
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 999,
  },
  tabIconWrapActive: {
    backgroundColor: COLORS.accentSoft,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textLight,
  },
  tabLabelActive: {
    color: COLORS.primaryMid,
    fontWeight: '800',
  },
});
