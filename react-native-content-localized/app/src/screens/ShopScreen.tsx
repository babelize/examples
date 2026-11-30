import { useTranslation } from "react-i18next";
import { useState } from 'react';
import { Alert, FlatList, Modal, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api, type Product } from '../api';
import { useLoad } from '../useLoad';
import { Badge, Button, colors, LoadState, ScreenHeader, SpeedBadge, styles as ui } from '../ui';

const price = (n: number) => `$${n.toFixed(2)}`;

function ProductDetail({ product, onClose, onSaved }: { product: Product; onClose: () => void; onSaved: () => void }) {
  const { t } = useTranslation();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(product.name);
  const [description, setDescription] = useState(product.description);

  const save = async () => {
    try {
      await api.updateProduct(product.id, { name, description });
      setEditing(false);
      onSaved();
    } catch (e) {
      Alert.alert(t("shop-screen.couldNotSave"), e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 14 }}>
        <Pressable onPress={onClose}>
          <Text style={s.back}>{t("shop-screen.backToShop")}</Text>
        </Pressable>
        <Text style={s.bigEmoji}>{product.emoji}</Text>
        {product.badge ? <Badge>{product.badge}</Badge> : null}
        {editing ? (
          <>
            <Text style={s.label}>{t("shop-screen.productName")}</Text>
            <TextInput style={s.input} value={name} onChangeText={setName} />
            <Text style={s.label}>{t("shop-screen.description")}</Text>
            <TextInput style={[s.input, { minHeight: 120 }]} value={description} onChangeText={setDescription} multiline />
            <Button label={t("shop-screen.saveChanges")} onPress={save} />
            <Button label={t("shop-screen.cancel")} kind="secondary" onPress={() => setEditing(false)} />
          </>
        ) : (
          <>
            <Text style={s.detailName}>{product.name}</Text>
            <Text style={s.detailPrice}>{price(product.price)}</Text>
            <Text style={s.detailDescription}>{product.description}</Text>
            <Button label={t("shop-screen.addToCart")} onPress={() => Alert.alert(t('shop-screen.addedToCart'), t('shop-screen.productIsInYourCart', { name: product.name }))} />
            <Button label={t("shop-screen.editProduct")} kind="secondary" onPress={() => setEditing(true)} />
            <Text style={s.hint}>{t("shop-screen.editingSavesToTheDatabase")}</Text>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

export function ShopScreen() {
  const { t } = useTranslation();
  const [category, setCategory] = useState<string | undefined>();
  const [selected, setSelected] = useState<Product | null>(null);
  const categories = useLoad(api.categories);
  const products = useLoad(() => api.products(category), [category]);
  const current = categories.data?.find((c) => c.id === category);

  return (
    <>
      <FlatList
        data={products.data ?? []}
        keyExtractor={(p) => p.id}
        ListHeaderComponent={
          <>
            <ScreenHeader title={t("shop-screen.shop")} subtitle={current?.description ?? t('shop-screen.freshCoffeeAndGear')} />
            <SpeedBadge timing={products.timing} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>
              <Pressable onPress={() => setCategory(undefined)} style={[s.chip, !category && s.chipActive]}>
                <Text style={[s.chipText, !category && s.chipTextActive]}>{t("shop-screen.all")}</Text>
              </Pressable>
              {(categories.data ?? []).map((c) => (
                <Pressable key={c.id} onPress={() => setCategory(c.id)} style={[s.chip, category === c.id && s.chipActive]}>
                  <Text style={[s.chipText, category === c.id && s.chipTextActive]}>{c.name}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </>
        }
        renderItem={({ item }) => (
          <Pressable onPress={() => setSelected(item)} style={({ pressed }) => [ui.card, s.productRow, pressed && { opacity: 0.7 }]}>
            <Text style={s.emoji}>{item.emoji}</Text>
            <View style={{ flex: 1, gap: 4 }}>
              <View style={s.nameRow}>
                <Text style={s.name} numberOfLines={1}>{item.name}</Text>
                <Text style={s.price}>{price(item.price)}</Text>
              </View>
              {item.badge ? <Badge>{item.badge}</Badge> : null}
              <Text style={s.description} numberOfLines={2}>{item.description}</Text>
            </View>
          </Pressable>
        )}
        ListEmptyComponent={products.data ? <Text style={s.empty}>{t("shop-screen.nothingHereYet")}</Text> : <LoadState error={products.error} onRetry={products.refresh} />}
        refreshControl={<RefreshControl refreshing={products.refreshing} onRefresh={products.refresh} />}
      />
      <Modal visible={!!selected} animationType="slide" onRequestClose={() => setSelected(null)}>
        {selected ? (
          <ProductDetail
            product={selected}
            onClose={() => setSelected(null)}
            onSaved={() => {
              setSelected(null);
              void products.refresh();
            }}
          />
        ) : null}
      </Modal>
    </>
  );
}

const s = StyleSheet.create({
  chips: { gap: 8, paddingHorizontal: 16, paddingBottom: 12 },
  chip: { borderRadius: 999, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 14, paddingVertical: 7, backgroundColor: colors.card },
  chipActive: { backgroundColor: colors.text, borderColor: colors.text },
  chipText: { color: colors.text, fontWeight: '500' },
  chipTextActive: { color: '#fff' },
  productRow: { flexDirection: 'row', gap: 12 },
  emoji: { fontSize: 34 },
  nameRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  name: { fontSize: 16, fontWeight: '600', color: colors.text, flexShrink: 1 },
  price: { fontSize: 15, fontWeight: '600', color: colors.text },
  description: { color: colors.muted, fontSize: 14, lineHeight: 19 },
  empty: { textAlign: 'center', color: colors.muted, marginTop: 40 },
  back: { color: colors.accent, fontSize: 16, fontWeight: '500' },
  bigEmoji: { fontSize: 72, textAlign: 'center' },
  detailName: { fontSize: 26, fontWeight: '700', color: colors.text },
  detailPrice: { fontSize: 20, fontWeight: '600', color: colors.text },
  detailDescription: { fontSize: 16, lineHeight: 23, color: colors.text },
  hint: { color: colors.muted, fontSize: 13, textAlign: 'center' },
  label: { fontWeight: '600', color: colors.text },
  input: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 12, fontSize: 16, color: colors.text },
});
