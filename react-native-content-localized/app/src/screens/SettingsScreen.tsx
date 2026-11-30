import { useTranslation } from "react-i18next";
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { api, API_URL } from '../api';
import { Button, colors, ScreenHeader, styles as ui } from '../ui';

/** Each language in its own name, so everyone finds theirs. */
const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'fr', name: 'Français' },
  { code: 'es', name: 'Español' },
  { code: 'de', name: 'Deutsch' },
  { code: 'ja', name: '日本語' },
  { code: 'hi', name: 'हिन्दी' },
  { code: 'it', name: 'Italiano' },
  { code: 'pt-BR', name: 'Português (Brasil)' },
  { code: 'ko', name: '한국어' },
];

function Row({ label, value, children }: { label: string; value?: string; children?: React.ReactNode }) {
  return (
    <View style={s.row}>
      <Text style={s.label}>{label}</Text>
      {children ?? <Text style={s.value}>{value}</Text>}
    </View>
  );
}

export function SettingsScreen() {
  const { t, i18n } = useTranslation();
  const [notifications, setNotifications] = useState(true);
  const [newsletter, setNewsletter] = useState(false);

  const clearCache = async () => {
    try {
      const { cleared } = await api.clearTranslations();
      Alert.alert(t('settings-screen.cacheCleared'), t('settings-screen.cacheClearedBody', { count: cleared }));
    } catch (e) {
      Alert.alert(t('settings-screen.couldNotClearCache'), e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <ScrollView>
      <ScreenHeader title={t("settings-screen.settings")} subtitle={t("settings-screen.manageYourAccountAndPreferences")} />
      <Text style={s.section}>{t("settings-screen.language")}</Text>
      <View style={ui.card}>
        {LANGUAGES.map((l) => {
          const selected = i18n.language === l.code;
          return (
            <Pressable
              key={l.code}
              onPress={() => void i18n.changeLanguage(l.code)}
              style={({ pressed }) => [s.row, pressed && { opacity: 0.6 }]}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
            >
              <Text style={[s.label, selected && s.selected]}>{l.name}</Text>
              <Text style={s.check}>{selected ? '✓' : ''}</Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={s.hint}>{t("settings-screen.languageHint")}</Text>
      <View style={{ marginHorizontal: 16, marginBottom: 16 }}>
        <Button label={t("settings-screen.clearTranslationCache")} kind="secondary" onPress={clearCache} />
      </View>
      <Text style={s.section}>{t("settings-screen.preferences")}</Text>
      <View style={ui.card}>
        <Row label={t("settings-screen.pushNotifications")}>
          <Switch value={notifications} onValueChange={setNotifications} trackColor={{ true: colors.accent }} />
        </Row>
        <Row label={t("settings-screen.weeklyNewsletter")}>
          <Switch value={newsletter} onValueChange={setNewsletter} trackColor={{ true: colors.accent }} />
        </Row>
      </View>
      <Text style={s.section}>{t("settings-screen.about")}</Text>
      <View style={ui.card}>
        <Row label={t("settings-screen.version")} value="1.0.0" />
        <Row label={t("settings-screen.api")} value={API_URL} />
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  section: { marginHorizontal: 20, marginBottom: 6, color: colors.muted, fontWeight: '600', textTransform: 'uppercase', fontSize: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, gap: 12 },
  label: { fontSize: 16, color: colors.text },
  selected: { color: colors.accent, fontWeight: '600' },
  check: { fontSize: 16, color: colors.accent, fontWeight: '700', width: 20, textAlign: 'right' },
  value: { fontSize: 15, color: colors.muted, flexShrink: 1, textAlign: 'right' },
  hint: { color: colors.muted, fontSize: 13, marginHorizontal: 24, marginTop: -4, marginBottom: 12 },
});
