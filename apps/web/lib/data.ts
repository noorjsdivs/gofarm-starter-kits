import { products, storeSettings } from "@gofarm/sample-data";

/*
 * The storefront's data source. The starter reads the sample package directly so it
 * builds and runs without a backend; the starter API serves the same records, and the
 * full version reads them from MongoDB and Sanity.
 */

export const getProducts = () => products.filter((product) => product.isPublished);
export const getProduct = (slug: string) => getProducts().find((product) => product.slug === slug);

export function money(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: storeSettings.currency,
  }).format(amount);
}

/** Populated reference or bare id → the populated object (or null). */
export function populated<T extends object>(value: string | T | null | undefined): T | null {
  return value && typeof value === "object" ? value : null;
}
