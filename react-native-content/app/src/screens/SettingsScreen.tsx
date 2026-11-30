import { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { API_URL } from '../api';
import { colors, ScreenHeader, styles as ui } from '../ui';

function Row({ label, value, children }: { label: string; value?: string; children?: React.ReactNode }) {
  return (
    <View style={s.row}>
      <Text style={s.label}>{label}</Text>
      {children ?? <Text style={s.value}>{value}</Text>}
    </View>
  );
}

export function SettingsScreen() {
  const [notifications, setNotifications] = useState(true);
  const [newsletter, setNewsletter] = useState(false);
  const deviceLocale = Intl.DateTimeFormat().resolvedOptions().locale;

  return (
    <ScrollView>
      <ScreenHeader title="Settings" subtitle="Manage your account and preferences" />
      <Text style={s.section}>Preferences</Text>
      <View style={ui.card}>
        <Row label="Push notifications">
          <Switch value={notifications} onValueChange={setNotifications} trackColor={{ true: colors.accent }} />
        </Row>
        <Row label="Weekly newsletter">
          <Switch value={newsletter} onValueChange={setNewsletter} trackColor={{ true: colors.accent }} />
        </Row>
        <Row label="Language" value={deviceLocale} />
      </View>
      <Text style={s.section}>About</Text>
      <View style={ui.card}>
        <Row label="Version" value="1.0.0" />
        <Row label="API" value={API_URL} />
      </View>
      <Text style={s.footer}>Change the simulator's language in Settings › General › Language & Region.</Text>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  section: { marginHorizontal: 20, marginBottom: 6, color: colors.muted, fontWeight: '600', textTransform: 'uppercase', fontSize: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, gap: 12 },
  label: { fontSize: 16, color: colors.text },
  value: { fontSize: 15, color: colors.muted, flexShrink: 1, textAlign: 'right' },
  footer: { textAlign: 'center', color: colors.muted, fontSize: 13, marginHorizontal: 24, marginVertical: 12 },
});
