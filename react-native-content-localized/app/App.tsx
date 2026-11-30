import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { FeedScreen } from './src/screens/FeedScreen';
import { ShopScreen } from './src/screens/ShopScreen';
import { UpdatesScreen } from './src/screens/UpdatesScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { colors } from './src/ui';

const tabs = [
  { id: 'feed', label: 'Feed', icon: '🏠', Screen: FeedScreen },
  { id: 'shop', label: 'Shop', icon: '🛍️', Screen: ShopScreen },
  { id: 'updates', label: 'Updates', icon: '🔔', Screen: UpdatesScreen },
  { id: 'settings', label: 'Settings', icon: '⚙️', Screen: SettingsScreen },
] as const;

export default function App() {
  const [tab, setTab] = useState<(typeof tabs)[number]['id']>('feed');
  const { Screen } = tabs.find((t) => t.id === tab)!;

  return (
    <SafeAreaProvider>
      <SafeAreaView style={s.root} edges={['top']}>
        <StatusBar style="dark" />
        <View style={{ flex: 1 }}>
          <Screen />
        </View>
        <SafeAreaView edges={['bottom']} style={s.tabBar}>
          {tabs.map((t) => (
            <Pressable key={t.id} onPress={() => setTab(t.id)} style={s.tab} accessibilityRole="tab" accessibilityState={{ selected: tab === t.id }}>
              <Text style={s.tabIcon}>{t.icon}</Text>
              <Text style={[s.tabLabel, tab === t.id && s.tabLabelActive]}>{t.label}</Text>
            </Pressable>
          ))}
        </SafeAreaView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  tabBar: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border, backgroundColor: colors.card },
  tab: { flex: 1, alignItems: 'center', paddingTop: 8, paddingBottom: 4, gap: 2 },
  tabIcon: { fontSize: 20 },
  tabLabel: { fontSize: 11, color: colors.muted },
  tabLabelActive: { color: colors.accent, fontWeight: '600' },
});
