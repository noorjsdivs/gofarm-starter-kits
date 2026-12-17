import { z } from "zod";
import {
  booleanish,
  catalogRefSchema,
  commaListSchema,
  type Image,
  imageSchema,
  objectIdSchema,
  optionalText,
  type Persisted,
  paginationQuerySchema,
  type SanityLinked,
  type SanitySyncResult,
  slugSchema,
  updateSchemaOf,
} from "./common.js";

/* ───────────────────────────── Categories ───────────────────────────── */

export const categoryInputSchema = z.object({
  title: z.string().trim().min(1).max(120),
  slug: slugSchema,
  description: optionalText(2000),
  image: imageSchema.optional(),
  parent: objectIdSchema.nullish(),
  featured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
});
export const categoryUpdateSchema = updateSchemaOf(categoryInputSchema);
export type CategoryInput = z.input<typeof categoryInputSchema>;

export const categoryQuerySchema = paginationQuerySchema.extend({
  limit: z.coerce.number().int().min(1).max(200).default(100),
  search: z.string().trim().max(100).optional(),
  featured: booleanish.optional(),
  isActive: booleanish.optional(),
  parent: z.union([objectIdSchema, z.literal("root")]).optional(),
});

export interface Category extends Persisted, SanityLinked {
  title: string;
  slug: string;
  description?: string;
  image?: Image;
  parent?: string | null;
  featured: boolean;
  isActive: boolean;
  sortOrder: number;
  productCount?: number;
}

/* ─────────────────────────────── Brands ─────────────────────────────── */

export const brandInputSchema = z.object({
  title: z.string().trim().min(1).max(120),
  slug: slugSchema,
  description: optionalText(2000),
  image: imageSchema.optional(),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
});
export const brandUpdateSchema = updateSchemaOf(brandInputSchema);
export type BrandInput = z.input<typeof brandInputSchema>;

export interface Brand extends Persisted, SanityLinked {
  title: string;
  slug: string;
  description?: string;
  image?: Image;
  isActive: boolean;
  sortOrder: number;
  productCount?: number;
}

/* ─────────── Product attributes (variant group, weight, size, colour) ─────────── */

/** "Product variant" in the storefront = product type/group (Vegetables, Fruits…). */
export const productVariantInputSchema = z.object({
  title: z.string().trim().min(1).max(120),
  slug: slugSchema,
  description: optionalText(2000),
  image: imageSchema.optional(),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
  seoTitle: optionalText(160),
  seoDescription: optionalText(320),
});
export const productVariantUpdateSchema = updateSchemaOf(productVariantInputSchema);

export interface ProductVariant extends Persisted, SanityLinked {
  title: string;
  slug: string;
  description?: string;
  image?: Image;
  isActive: boolean;
  sortOrder: number;
  seoTitle?: string;
  seoDescription?: string;
}

export const weightUnits = ["g", "kg", "lb", "oz"] as const;

export const weightInputSchema = z.object({
  name: z.string().trim().min(1).max(60),
  value: z.string().trim().min(1).max(60),
  unit: z.enum(weightUnits),
  /** Normalised to grams so weights sort and price correctly. */
  numericValue: z.number().nonnegative(),
  description: optionalText(500),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
});
export const weightUpdateSchema = updateSchemaOf(weightInputSchema);

export interface Weight extends Persisted, SanityLinked {
  name: string;
  value: string;
  unit: (typeof weightUnits)[number];
  numericValue: number;
  description?: string;
  isActive: boolean;
  sortOrder: number;
}

export const sizeInputSchema = z.object({
  name: z.string().trim().min(1).max(60),
  value: z.string().trim().min(1).max(60),
  description: optionalText(500),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
});
export const sizeUpdateSchema = updateSchemaOf(sizeInputSchema);

export interface Size extends Persisted, SanityLinked {
  name: string;
  value: string;
  description?: string;
  isActive: boolean;
  sortOrder: number;
}

export const colorInputSchema = z.object({
  name: z.string().trim().min(1).max(60),
  hex: z.string().regex(/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i, "Use a hex colour like #00a844"),
  description: optionalText(500),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
});
export const colorUpdateSchema = updateSchemaOf(colorInputSchema);

export interface Color extends Persisted, SanityLinked {
  name: string;
  hex: string;
  description?: string;
  isActive: boolean;
  sortOrder: number;
}

/* ────────────────────────────── Products ────────────────────────────── */

export const productStatuses = ["new", "hot", "sale"] as const;
export const productStatusSchema = z.enum(productStatuses);

export const ratingDistributionSchema = z.object({
  fiveStars: z.number().int().nonnegative().default(0),
  fourStars: z.number().int().nonnegative().default(0),
  threeStars: z.number().int().nonnegative().default(0),
  twoStars: z.number().int().nonnegative().default(0),
  oneStar: z.number().int().nonnegative().default(0),
});

const productBaseSchema = z.object({
  name: z.string().trim().min(1).max(200),
  slug: slugSchema,
  description: optionalText(10000),
  images: z.array(imageSchema).max(12).default([]),
  /** Selling price before discount. */
  price: z.number().nonnegative(),
  /** Discount in percent (0–100). */
  discount: z.number().min(0).max(100).default(0),
  /** Weight in grams the base price refers to. */
  baseWeight: z.number().positive().optional(),
  stock: z.number().int().nonnegative().default(0),
  sku: optionalText(64),
  status: productStatusSchema.nullish(),
  categories: z.array(objectIdSchema).default([]),
  brand: objectIdSchema.nullish(),
  variant: objectIdSchema.nullish(),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(true),
  profitMargin: z.number().min(0).optional(),

  hasWeights: z.boolean().default(false),
  useAllWeights: z.boolean().default(true),
  weights: z.array(objectIdSchema).default([]),

  hasVariants: z.boolean().default(false),
  useAllSizes: z.boolean().default(true),
  sizes: z.array(objectIdSchema).default([]),
  useAllColors: z.boolean().default(true),
  colors: z.array(objectIdSchema).default([]),

  enableRatingsManagement: z.boolean().default(false),
  averageRating: z.number().min(0).max(5).default(0),
  totalReviews: z.number().int().nonnegative().default(0),
  ratingDistribution: ratingDistributionSchema.optional(),

  tags: z.array(z.string().trim().min(1).max(40)).max(30).default([]),
  seoTitle: optionalText(160),
  seoDescription: optionalText(320),
});

export const productInputSchema = productBaseSchema;
export const productUpdateSchema = updateSchemaOf(productBaseSchema);
export type ProductInput = z.input<typeof productInputSchema>;

export const productSorts = [
  "newest",
  "oldest",
  "price-asc",
  "price-desc",
  "name-asc",
  "name-desc",
  "rating",
  /** Alias of `rating`. */
  "rating-desc",
  "stock-asc",
  /** Highest discount first. */
  "discount-desc",
  /** Most reviewed first, then best rated. */
  "popular",
  /** Featured products first, then newest. */
  "featured",
] as const;
export type ProductSort = (typeof productSorts)[number];

/**
 * Filters shared by `GET /products` and `GET /products/facets`.
 *
 * Every id-or-slug value (`category`, `brand`, `variant`, `categories`, `brands`)
 * also accepts the Sanity document id; `ids` and `exclude` accept MongoDB or Sanity
 * product ids. Lists are comma-separated.
 */
export const productFilterQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  /** Category id, slug or Sanity id. */
  category: z.string().trim().max(160).optional(),
  /** Any of these categories (ids, slugs or Sanity ids, comma-separated). */
  categories: commaListSchema(catalogRefSchema, 50),
  /** Brand id, slug or Sanity id. */
  brand: z.string().trim().max(160).optional(),
  /** Any of these brands (ids, slugs or Sanity ids, comma-separated). */
  brands: commaListSchema(catalogRefSchema, 50),
  /** Product-variant (type) id, slug or Sanity id. */
  variant: z.string().trim().max(160).optional(),
  /** One status or several, comma-separated (`new,sale`). */
  status: commaListSchema(productStatusSchema, productStatuses.length),
  featured: booleanish.optional(),
  /** Staff only — the public always gets published products. */
  published: booleanish.optional(),
  inStock: booleanish.optional(),
  /** `true`: discount > 0. `false`: no discount. */
  hasDiscount: booleanish.optional(),
  /** Minimum `averageRating` (0–5). */
  minRating: z.coerce.number().min(0).max(5).optional(),
  /** On `price` (before discount). */
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().nonnegative().optional(),
  /** Products of one marketplace seller (MongoDB id). */
  seller: objectIdSchema.optional(),
  /** `true`: marketplace sellers' products only; `false`: GoFarm's own only. */
  marketplace: booleanish.optional(),
  /** Staff only — seller-product approval state. */
  approval: z.enum(["approved", "pending", "rejected"]).optional(),
  /** MongoDB or Sanity product ids (comma-separated, ≤ 100). Without `sort`, results keep this order. */
  ids: commaListSchema(catalogRefSchema, 100),
  /** Product ids to leave out — MongoDB or Sanity (comma-separated, ≤ 100). */
  exclude: commaListSchema(catalogRefSchema, 100),
});
export type ProductFilterQuery = z.infer<typeof productFilterQuerySchema>;

export const productQuerySchema = productFilterQuerySchema.extend({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(200).default(20),
  /** Defaults to `newest` — except with `ids`, where omitting it keeps the requested order. */
  sort: z.enum(productSorts).optional(),
});
export type ProductQuery = z.infer<typeof productQuerySchema>;

/** `GET /products/facets` takes the list filters, without pagination or sort. */
export const productFacetsQuerySchema = productFilterQuerySchema;
export type ProductFacetsQuery = ProductFilterQuery;

/** `GET /products/:idOrSlug` — a MongoDB id, a slug or a Sanity id. */
export const productRefParamsSchema = z.object({ idOrSlug: catalogRefSchema });
/** `GET /products/:id/related` — `:id` may also be a slug or a Sanity id. */
export const relatedProductsParamsSchema = z.object({ id: catalogRefSchema });

/** `GET /products/:id/related?limit=` */
export const relatedProductsQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(24).default(8),
});

export interface ProductFacetBucket {
  _id: string;
  sanityId: string | null;
  title: string;
  slug: string;
  count: number;
}

/** Counts over the products matching the filters (published only, for the public). */
export interface ProductFacets {
  total: number;
  /** Range of `price` (before discount); `{ min: 0, max: 0 }` when nothing matches. */
  price: { min: number; max: number };
  categories: ProductFacetBucket[];
  brands: ProductFacetBucket[];
  variants: ProductFacetBucket[];
  statuses: { status: (typeof productStatuses)[number]; count: number }[];
}

type Ref<T> = string | T;

export interface Product extends Persisted, SanityLinked {
  name: string;
  slug: string;
  description?: string;
  images: Image[];
  price: number;
  discount: number;
  /** Price after discount, computed by the API. */
  finalPrice: number;
  baseWeight?: number;
  stock: number;
  sku?: string;
  status?: (typeof productStatuses)[number] | null;
  categories: Ref<Pick<Category, "_id" | "title" | "slug" | "image" | "sanityId">>[];
  brand?: Ref<Pick<Brand, "_id" | "title" | "slug" | "image" | "sanityId">> | null;
  variant?: Ref<Pick<ProductVariant, "_id" | "title" | "slug" | "sanityId">> | null;
  isFeatured: boolean;
  isPublished: boolean;
  profitMargin?: number;
  hasWeights: boolean;
  useAllWeights: boolean;
  weights: Ref<Weight>[];
  hasVariants: boolean;
  useAllSizes: boolean;
  sizes: Ref<Size>[];
  useAllColors: boolean;
  colors: Ref<Color>[];
  enableRatingsManagement: boolean;
  averageRating: number;
  totalReviews: number;
  ratingDistribution?: z.infer<typeof ratingDistributionSchema>;
  tags: string[];
  seoTitle?: string;
  seoDescription?: string;
  /** Only on staff write responses (create, update, stock): how the Sanity mirror went. */
  sanitySync?: SanitySyncResult;
  /** The marketplace seller who lists it; `null` for GoFarm's own products. */
  seller?: { _id: string; storeName: string; slug: string; logo?: Image | null } | string | null;
  /** Seller products go live once approved; GoFarm's own are always `approved`. */
  approvalStatus?: "approved" | "pending" | "rejected";
  approvalNote?: string;
}

export const stockAdjustSchema = z.object({
  /** Positive to restock, negative to deduct. */
  delta: z.number().int(),
  reason: optionalText(200),
});

export const bulkIdsSchema = z.object({
  ids: z.array(objectIdSchema).min(1).max(200),
});
