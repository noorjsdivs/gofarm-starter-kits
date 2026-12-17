/** GoFarm brand colours (same tokens as packages/ui/src/theme.css). */
export const colors = {
  green: "#00a844",
  greenSoft: "#e6f6ec",
  orange: "#fe8f18",
  orangeSoft: "#fff7ee",
  brand: "#015132",
  ink: "#14261d",
  muted: "#5b6d63",
  border: "#dfe7dc",
  surface: "#f5f8f4",
  white: "#ffffff",
} as const;

export function money(amount: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
}
