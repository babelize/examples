import { useTranslation } from "react-i18next";
import { Alert, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { api, type FeedItem } from '../api';
import { useLoad } from '../useLoad';
import { Badge, colors, LoadState, ScreenHeader, SpeedBadge, styles as ui } from '../ui';

function timeAgo(iso: string): string {
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.round(minutes / 60);
  return hours < 24 ? `${hours}h` : `${Math.round(hours / 24)}d`;
}

function FeedCard({ item }: { item: FeedItem }) {
  const { t } = useTranslation();
  const promo = item.kind === 'promo';
  return (
    <View style={[ui.card, promo && s.promo]}>
      <View style={s.row}>
        <Text style={s.avatar}>{item.author.avatar}</Text>
        <View style={{ flex: 1 }}>
          <Text style={s.name}>{item.author.name}</Text>
          <Text style={s.meta}>
            {item.author.handle} · {timeAgo(item.createdAt)}
          </Text>
        </View>
        {item.label ? <Badge>{item.label}</Badge> : null}
      </View>
      {item.author.bio ? <Text style={s.bio}>{item.author.bio}</Text> : null}
      <Text style={s.text}>{item.text}</Text>
      <View style={s.actions}>
        <Pressable onPress={() => Alert.alert(t('feed-screen.liked'), t('feed-screen.youLikedThisPost'))}>
          <Text style={s.action}>{t("feed-screen.likes", { itemLikes: item.likes })}</Text>
        </Pressable>
        <Pressable onPress={() => Alert.alert(t('feed-screen.share'), t('feed-screen.sharingIsNotAvailable'))}>
          <Text style={s.action}>{t("feed-screen.share")}</Text>
        </Pressable>
        {item.cta ? (
          <Pressable onPress={() => Alert.alert(item.cta!, t('feed-screen.thisWouldOpenTheShop'))} style={s.cta}>
            <Text style={s.ctaText}>{item.cta}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

export function FeedScreen() {
  const { t } = useTranslation();
  const { data, timing, error, refreshing, refresh } = useLoad(api.feed);
  return (
    <FlatList
      data={data ?? []}
      keyExtractor={(i) => i.id}
      renderItem={({ item }) => <FeedCard item={item} />}
      ListHeaderComponent={<><ScreenHeader title={t("feed-screen.feed")} subtitle={t("feed-screen.whatTheCommunityIsBrewing")} /><SpeedBadge timing={timing} /></>}
      ListEmptyComponent={data ? <Text style={s.empty}>{t("feed-screen.noPostsYetBeThe")}</Text> : <LoadState error={error} onRetry={refresh} />}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
    />
  );
}

const s = StyleSheet.create({
  promo: { borderColor: colors.accent, borderWidth: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: { fontSize: 30 },
  name: { fontWeight: '600', fontSize: 15, color: colors.text },
  meta: { color: colors.muted, fontSize: 13 },
  bio: { color: colors.muted, fontSize: 13, fontStyle: 'italic', marginTop: 8 },
  text: { fontSize: 15, lineHeight: 21, color: colors.text, marginTop: 8 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 18, marginTop: 12 },
  action: { color: colors.muted, fontSize: 14 },
  cta: { marginLeft: 'auto', backgroundColor: colors.accent, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  ctaText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  empty: { textAlign: 'center', color: colors.muted, marginTop: 40 },
});
