import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { colors } from "@/lib/theme";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerTintColor: colors.ink,
          headerShadowVisible: false,
          headerStyle: { backgroundColor: colors.white },
          contentStyle: { backgroundColor: colors.surface },
          headerBackTitle: "Back",
        }}
      >
        <Stack.Screen name="index" options={{ title: "GoFarm" }} />
        <Stack.Screen name="product/[slug]" options={{ title: "" }} />
      </Stack>
    </SafeAreaProvider>
  );
}
