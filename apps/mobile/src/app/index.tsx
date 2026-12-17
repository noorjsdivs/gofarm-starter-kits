import { products } from "@gofarm/sample-data";
import { Image } from "expo-image";
import { Link } from "expo-router";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { PurchaseCard } from "@/components/purchase-card";
import { colors, money } from "@/lib/theme";

/** Shop screen: the sample products (the full app loads them from the API). */
export default function ShopScreen() {
  const list = products.filter((product) => product.isPublished);

  return (
    <FlatList
      data={list}
      keyExtractor={(product) => product._id}
      numColumns={2}
      columnWrapperStyle={styles.row}
      contentContainerStyle={styles.content}
      ListHeaderComponent={
        <View style={styles.header}>
          <PurchaseCard />
          <Text style={styles.heading}>Sample products</Text>
        </View>
      }
      renderItem={({ item: product }) => (
        <Link href={{ pathname: "/product/[slug]", params: { slug: product.slug } }} asChild>
          <Pressable style={styles.card}>
            <Image
              source={product.images[0]?.url}
              alt={product.images[0]?.alt}
              contentFit="contain"
              style={styles.image}
            />
            {product.discount > 0 && <Text style={styles.badge}>−{product.discount}%</Text>}
            <Text style={styles.name} numberOfLines={2}>
              {product.name}
            </Text>
            <Text style={styles.price}>{money(product.finalPrice)}</Text>
          </Pressable>
        </Link>
      )}
    />
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 12 },
  header: { gap: 16, marginBottom: 4 },
  heading: { fontSize: 20, fontWeight: "700", color: colors.brand },
  row: { gap: 12 },
  card: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    gap: 6,
  },
  image: { width: "100%", aspectRatio: 1, borderRadius: 12, backgroundColor: colors.surface },
  badge: {
    position: "absolute",
    top: 16,
    left: 16,
    backgroundColor: colors.green,
    color: colors.white,
    fontSize: 12,
    fontWeight: "700",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    overflow: "hidden",
  },
  name: { fontSize: 15, fontWeight: "600", color: colors.ink },
  price: { fontSize: 16, fontWeight: "700", color: colors.green },
});
