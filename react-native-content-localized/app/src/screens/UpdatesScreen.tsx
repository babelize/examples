import { useTranslation } from "react-i18next";
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { api } from '../api';
import { useLoad } from '../useLoad';
import { Badge, colors, LoadState, ScreenHeader, SpeedBadge, styles as ui } from '../ui';

export function UpdatesScreen() {
  const { t } = useTranslation();
  const { data, timing, error, refreshing, refresh } = useLoad(api.announcements);
  return (
    <FlatList
      data={data ?? []}
      keyExtractor={(a) => a.id}
      ListHeaderComponent={<><ScreenHeader title={t("updates-screen.updates")} subtitle={t("updates-screen.newsFromTheNorthwindTeam")} /><SpeedBadge timing={timing} /></>}
      renderItem={({ item }) => (
        <View style={[ui.card, { gap: 8 }]}>
          <View style={s.row}>
            <Badge>{item.tag}</Badge>
            <Text style={s.date}>{new Date(item.createdAt).toLocaleDateString()}</Text>
          </View>
          <Text style={s.title}>{item.title}</Text>
          <Text style={s.body}>{item.body}</Text>
        </View>
      )}
      ListEmptyComponent={data ? <Text style={s.empty}>{t("updates-screen.youreAllCaughtUp")}</Text> : <LoadState error={error} onRetry={refresh} />}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
    />
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  date: { color: colors.muted, fontSize: 13 },
  title: { fontSize: 17, fontWeight: '600', color: colors.text },
  body: { fontSize: 15, lineHeight: 21, color: colors.text },
  empty: { textAlign: 'center', color: colors.muted, marginTop: 40 },
});
