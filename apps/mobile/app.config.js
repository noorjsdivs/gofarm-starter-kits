const { existsSync, readFileSync } = require("node:fs");
const path = require("node:path");

/** Read the monorepo root `.env` without overriding values already in the environment. */
function loadRootEnv() {
  const file = path.resolve(__dirname, "../../.env");
  if (!existsSync(file)) return;
  for (const line of readFileSync(file, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq);
    if (process.env[key]) continue;
    process.env[key] = trimmed
      .slice(eq + 1)
      .trim()
      .replace(/^(['"])(.*)\1$/, "$2");
  }
}

loadRootEnv();

const env = (key) => process.env[key] || process.env[`NEXT_PUBLIC_${key}`] || "";

/** @type {import('expo/config').ExpoConfig} */
module.exports = {
  name: "GoFarm Starter",
  slug: "gofarm-starter",
  scheme: "gofarm",
  version: "0.1.0",
  orientation: "portrait",
  icon: "./assets/icon.png",
  userInterfaceStyle: "light",
  splash: {
    image: "./assets/splash-icon.png",
    resizeMode: "contain",
    backgroundColor: "#ffffff",
  },
  ios: {
    supportsTablet: true,
    bundleIdentifier: "com.gofarm.starter",
  },
  android: {
    package: "com.gofarm.starter",
    adaptiveIcon: {
      backgroundColor: "#00a844",
      foregroundImage: "./assets/android-icon-foreground.png",
      backgroundImage: "./assets/android-icon-background.png",
      monochromeImage: "./assets/android-icon-monochrome.png",
    },
  },
  web: {
    favicon: "./assets/favicon.png",
  },
  plugins: ["expo-router", "expo-image", "expo-web-browser"],
  experiments: {
    typedRoutes: true,
  },
  extra: {
    // The starter screens read the sample package directly; the API is there for your own calls.
    apiUrl: env("EXPO_PUBLIC_API_URL") || env("API_URL") || "http://localhost:8000",
    purchaseUrl: env("EXPO_PUBLIC_PURCHASE_CODE_URL") || env("PURCHASE_CODE_URL"),
  },
};
