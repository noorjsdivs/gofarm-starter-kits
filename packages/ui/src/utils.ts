import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

/** An amount in any ISO currency; falls back to "CODE 1.00" for codes Intl doesn't know. */
export function money(amount: number | null | undefined, currencyCode = "USD") {
  const code = (currencyCode || "USD").toUpperCase();
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: code }).format(
      amount ?? 0,
    );
  } catch {
    return `${code} ${(amount ?? 0).toFixed(2)}`;
  }
}

export function formatDate(value: string | Date) {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(new Date(value));
}

export function dateTime(value: string | null | undefined) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(
    new Date(value),
  );
}

/** "Noor Mohammad" → "NM"; falls back to the email's local part. */
export function initials(name?: string, email?: string) {
  const source = name?.trim() || email?.split("@")[0] || "?";
  return source
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}
