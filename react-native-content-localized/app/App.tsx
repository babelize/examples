import { useEffect, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { FeedScreen } from './src/screens/FeedScreen';
import { ShopScreen } from './src/screens/ShopScreen';
import { UpdatesScreen } from './src/screens/UpdatesScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { colors } from './src/ui';

// Labels are i18n keys, resolved with t() when rendered: a module-level constant runs before the language is known.
const tabs = [
  { id: 'feed', label: 'app.tabs.feed', icon: '🏠', Screen: FeedScreen },
  { id: 'shop', label: 'app.tabs.shop', icon: '🛍️', Screen: ShopScreen },
  { id: 'updates', label: 'app.tabs.updates', icon: '🔔', Screen: UpdatesScreen },
  { id: 'settings', label: 'app.tabs.settings', icon: '⚙️', Screen: SettingsScreen },
] as const;

type TabId = (typeof tabs)[number]['id'];

/** `?tab=shop&lang=ko` from a link (`exp://…/--/?tab=shop&lang=ko` in Expo Go). */
function linkParams(url: string | null | undefined): { tab?: TabId; lang?: string } {
  const query = url?.split('?')[1] ?? '';
  const params = Object.fromEntries(query.split('&').filter(Boolean).map((p) => p.split('=').map(decodeURIComponent)));
  const tab = tabs.find((x) => x.id === params.tab)?.id;
  return { tab, lang: params.lang || undefined };
}

export default function App() {
  const { t, i18n } = useTranslation();
  const [tab, setTab] = useState<TabId>('feed');
  const { Screen } = tabs.find((x) => x.id === tab)!;

  // Open a tab in a language from a link, for demos and screenshots:
  // xcrun simctl openurl booted "exp://127.0.0.1:8081/--/?tab=shop&lang=ko"
  useEffect(() => {
    const open = (url: string | null | undefined) => {
      const { tab: linked, lang } = linkParams(url);
      if (lang) void i18n.changeLanguage(lang);
      if (linked) setTab(linked);
    };
    void Linking.getInitialURL().then(open);
    const sub = Linking.addEventListener('url', ({ url }) => open(url));
    return () => sub.remove();
  }, [i18n]);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={s.root} edges={['top']}>
        <StatusBar style="dark" />
        <View style={{ flex: 1 }}>
          <Screen />
        </View>
        <SafeAreaView edges={['bottom']} style={s.tabBar}>
          {tabs.map((item) => (
            <Pressable key={item.id} onPress={() => setTab(item.id)} style={s.tab} accessibilityRole="tab" accessibilityState={{ selected: tab === item.id }}>
              <Text style={s.tabIcon}>{item.icon}</Text>
              <Text style={[s.tabLabel, tab === item.id && s.tabLabelActive]}>{t(item.label)}</Text>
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
