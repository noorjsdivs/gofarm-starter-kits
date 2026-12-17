import { productBySlug } from "@gofarm/sample-data";
import { Image } from "expo-image";
import { Stack, useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { PurchaseCard } from "@/components/purchase-card";
import { colors, money } from "@/lib/theme";

export default function ProductScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const product = productBySlug(slug);

  if (!product) {
    return (
      <View style={styles.empty}>
        <Text>Product not found.</Text>
      </View>
    );
  }

  const seller = typeof product.seller === "object" ? product.seller : null;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: product.name }} />
      <Image
        source={product.images[0]?.url}
        alt={product.images[0]?.alt}
        contentFit="contain"
        style={styles.image}
      />
      <Text style={styles.name}>{product.name}</Text>
      <View style={styles.priceRow}>
        <Text style={styles.price}>{money(product.finalPrice)}</Text>
        {product.discount > 0 && <Text style={styles.list}>{money(product.price)}</Text>}
        <Text style={styles.unit}>
          {product.baseWeight ? `per ${product.baseWeight} g` : "each"}
        </Text>
      </View>
      <Text style={styles.meta}>
        ★ {product.averageRating.toFixed(1)} · {product.totalReviews} reviews · {product.stock} in
        stock
      </Text>
      <Text style={styles.body}>{product.description}</Text>
      <Text style={styles.meta}>{seller ? `Sold by ${seller.storeName}` : "Sold by GoFarm"}</Text>
      <PurchaseCard />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 12 },
  empty: { flex: 1, alignItems: "center", justifyContent: "center" },
  image: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: 20,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  name: { fontSize: 24, fontWeight: "700", color: colors.brand },
  priceRow: { flexDirection: "row", alignItems: "baseline", gap: 8 },
  price: { fontSize: 22, fontWeight: "700", color: colors.green },
  list: { fontSize: 16, color: colors.muted, textDecorationLine: "line-through" },
  unit: { marginLeft: "auto", color: colors.muted },
  meta: { color: colors.muted },
  body: { fontSize: 15, lineHeight: 22, color: colors.ink },
});
