import {
  categoryQuerySchema,
  type Product,
  productQuerySchema,
  productRefParamsSchema,
} from "@gofarm/contracts";
import { brands, categories, products, storeSettings } from "@gofarm/sample-data";
import { Router } from "express";
import { HttpError, ok, paginate } from "../lib/http.js";

export const catalogRouter = Router();

const refMatches = (ref: unknown, value: string) =>
  typeof ref === "string"
    ? ref === value
    : typeof ref === "object" &&
      ref !== null &&
      [
        (ref as { _id?: string })._id,
        (ref as { slug?: string }).slug,
        (ref as { sanityId?: string }).sanityId,
      ].includes(value);

const sorters: Partial<Record<string, (a: Product, b: Product) => number>> = {
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  "price-asc": (a, b) => a.finalPrice - b.finalPrice,
  "price-desc": (a, b) => b.finalPrice - a.finalPrice,
  "name-asc": (a, b) => a.name.localeCompare(b.name),
};

/**
 * `GET /products` — the same query schema as the full API. This starter filters the
 * sample array in memory; the full version builds a MongoDB query from it.
 */
catalogRouter.get("/products", (req, res) => {
  const query = productQuerySchema.parse(req.query);
  let list = products.filter((product) => product.isPublished);
  if (query.search) {
    const term = query.search.toLowerCase();
    list = list.filter((p) => `${p.name} ${p.tags.join(" ")}`.toLowerCase().includes(term));
  }
  const category = query.category;
  if (category) list = list.filter((p) => p.categories.some((c) => refMatches(c, category)));
  if (query.featured !== undefined) list = list.filter((p) => p.isFeatured === query.featured);
  list = [...list].sort(sorters[query.sort ?? "newest"] ?? sorters.newest);
  const { data, meta } = paginate(list, query.page, query.limit);
  ok(res, data, meta);
});

/** `GET /products/:idOrSlug` — a MongoDB id, a slug or a Sanity id. */
catalogRouter.get("/products/:idOrSlug", (req, res) => {
  const { idOrSlug } = productRefParamsSchema.parse(req.params);
  const product = products.find((p) => [p._id, p.slug, p.sanityId].includes(idOrSlug));
  if (!product) throw new HttpError(404, "NOT_FOUND", "Product not found");
  ok(res, product);
});

catalogRouter.get("/categories", (req, res) => {
  const query = categoryQuerySchema.parse(req.query);
  let list = categories;
  if (query.featured !== undefined) list = list.filter((c) => c.featured === query.featured);
  const { data, meta } = paginate(list, query.page, query.limit);
  ok(res, data, meta);
});

catalogRouter.get("/brands", (_req, res) => ok(res, brands));

/** Public store settings (currency, shipping, tax). */
catalogRouter.get("/settings", (_req, res) => ok(res, storeSettings));
