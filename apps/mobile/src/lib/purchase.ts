import { links } from "@gofarm/sample-data";
import Constants from "expo-constants";
import * as WebBrowser from "expo-web-browser";

/** Opens the "buy the full source code" page (overridable with EXPO_PUBLIC_PURCHASE_CODE_URL). */
export function openPurchasePage() {
  const override = Constants.expoConfig?.extra?.purchaseUrl as string | undefined;
  return WebBrowser.openBrowserAsync(override || links.buy);
}
