import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import type { LoadTiming } from './api';
import type { ReactNode } from 'react';

export const colors = {
  bg: '#f6f5f2',
  card: '#ffffff',
  text: '#1c1b19',
  muted: '#6f6b63',
  border: '#e6e3dc',
  accent: '#00bd7d',
  accentSoft: '#e2f7ef',
  warn: '#b45309',
};

export function ScreenHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.header}>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

export function Badge({ children }: { children: ReactNode }) {
  return (
    <View style={styles.badge}>
      <Text style={styles.badgeText}>{children}</Text>
    </View>
  );
}

export function Button({ label, onPress, kind = 'primary' }: { label: string; onPress: () => void; kind?: 'primary' | 'secondary' }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.button, kind === 'secondary' && styles.buttonSecondary, pressed && { opacity: 0.7 }]}
    >
      <Text style={[styles.buttonText, kind === 'secondary' && styles.buttonTextSecondary]}>{label}</Text>
    </Pressable>
  );
}

/** How fast this screen's content came back, in which language. */
export function SpeedBadge({ timing }: { timing?: LoadTiming }) {
  const { t } = useTranslation();
  if (!timing) return null;
  const slow = timing.translateMs > 100;
  const ms = (n: number) => (n >= 1000 ? t("ui.var0S", { var0: (n / 1000).toFixed(1) }) : t("ui.mathMs", { Math: Math.round(n) }));
  return (
    <View style={[styles.speed, slow && styles.speedSlow]}>
      <Text style={[styles.speedText, slow && styles.speedTextSlow]}>
        {t('ui.speedBadge', { locale: timing.locale, translate: ms(timing.translateMs), total: ms(timing.totalMs) })}
      </Text>
    </View>
  );
}

export function LoadState({ error, onRetry }: { error: string | null; onRetry: () => void }) {
  const { t } = useTranslation();
  if (!error) return <ActivityIndicator style={{ marginTop: 40 }} color={colors.accent} />;
  return (
    <View style={styles.error}>
      <Text style={styles.errorTitle}>{t("ui.couldntLoadThisPage")}</Text>
      <Text style={styles.errorBody}>{t("ui.checkThatTheApiIs")}</Text>
      <Text style={styles.errorDetail}>{error}</Text>
      <Button label={t("ui.tryAgain")} onPress={onRetry} />
    </View>
  );
}

export const styles = StyleSheet.create({
  header: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 },
  title: { fontSize: 28, fontWeight: '700', color: colors.text },
  subtitle: { fontSize: 15, color: colors.muted, marginTop: 2 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: 14,
    marginHorizontal: 16,
    marginBottom: 12,
  },
  badge: { alignSelf: 'flex-start', backgroundColor: colors.accentSoft, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  badgeText: { color: '#047857', fontSize: 12, fontWeight: '600' },
  button: { backgroundColor: colors.accent, borderRadius: 10, paddingVertical: 12, paddingHorizontal: 16, alignItems: 'center' },
  buttonSecondary: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  buttonTextSecondary: { color: colors.text },
  error: { margin: 16, padding: 16, gap: 8, backgroundColor: colors.card, borderRadius: 14 },
  errorTitle: { fontSize: 17, fontWeight: '600', color: colors.text },
  errorBody: { color: colors.muted },
  speed: { alignSelf: 'flex-start', marginHorizontal: 16, marginBottom: 10, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: colors.accentSoft },
  speedSlow: { backgroundColor: '#fef3c7' },
  speedText: { fontSize: 12, fontWeight: '600', color: '#047857', fontFamily: 'Menlo' },
  speedTextSlow: { color: colors.warn },
  errorDetail: { color: colors.warn, fontSize: 12, fontFamily: 'Menlo' },
});
