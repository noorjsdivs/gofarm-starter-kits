import { Pressable, StyleSheet, Text, View } from "react-native";
import { openPurchasePage } from "@/lib/purchase";
import { colors } from "@/lib/theme";

/** "Get the full source code" card, shown on every screen of the starter. */
export function PurchaseCard() {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>GoFarm starter kit</Text>
      <Text style={styles.body}>
        The full app adds sign-in, cart, checkout, orders, wishlist and seller shops on the real
        API.
      </Text>
      <Pressable
        accessibilityRole="link"
        onPress={() => void openPurchasePage()}
        style={({ pressed }) => [styles.button, pressed && { opacity: 0.85 }]}
      >
        <Text style={styles.buttonText}>Get the full source code</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.brand, borderRadius: 20, padding: 18, gap: 8 },
  title: { color: colors.white, fontSize: 17, fontWeight: "700" },
  body: { color: "rgba(255,255,255,0.8)", fontSize: 14, lineHeight: 20 },
  button: {
    alignSelf: "flex-start",
    backgroundColor: colors.orange,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginTop: 4,
  },
  buttonText: { color: colors.white, fontWeight: "700" },
});
