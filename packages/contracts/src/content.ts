import { z } from "zod";
import {
  type Image,
  imageSchema,
  objectIdSchema,
  optionalText,
  type Persisted,
  type SanityLinked,
  slugSchema,
  updateSchemaOf,
} from "./common.js";

/* ────────────────────────────── Banners ────────────────────────────── */

export const bannerInputSchema = z.object({
  title: z.string().trim().min(1).max(200),
  subtitle: optionalText(300),
  image: imageSchema,
  buttonTitle: optionalText(60),
  buttonHref: optionalText(500),
  placement: z.string().trim().max(60).default("home-hero"),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
});
export const bannerUpdateSchema = updateSchemaOf(bannerInputSchema);

export interface Banner extends Persisted, SanityLinked {
  title: string;
  subtitle?: string;
  image: Image;
  buttonTitle?: string;
  buttonHref?: string;
  placement: string;
  isActive: boolean;
  sortOrder: number;
}

/* ─────────────────────────────── Menus ─────────────────────────────── */

const menuLinkSchema = z.object({
  title: z.string().trim().min(1).max(120),
  href: z.string().trim().min(1).max(500),
});

const menuSubItemSchema = menuLinkSchema.extend({
  subItems: z.array(menuLinkSchema).default([]),
});

const menuMegaColumnSchema = z.object({
  title: z.string().trim().min(1).max(120),
  items: z.array(menuLinkSchema).default([]),
});

export const menuInputSchema = z.object({
  title: z.string().trim().min(1).max(120),
  href: z.string().trim().min(1).max(500),
  order: z.number().int().default(0),
  isActive: z.boolean().default(true),
  isMega: z.boolean().default(false),
  subItems: z.array(menuSubItemSchema).default([]),
  megaData: z.array(menuMegaColumnSchema).default([]),
});
export const menuUpdateSchema = updateSchemaOf(menuInputSchema);

export type MenuInput = z.infer<typeof menuInputSchema>;
export interface Menu extends Persisted, SanityLinked, MenuInput {}

/* ──────────────────────────────── Blog ──────────────────────────────── */

export const blogAuthorInputSchema = z.object({
  name: z.string().trim().min(1).max(120),
  slug: slugSchema,
  bio: optionalText(2000),
  image: imageSchema.optional(),
});
export const blogAuthorUpdateSchema = updateSchemaOf(blogAuthorInputSchema);

export interface BlogAuthor extends Persisted, SanityLinked {
  name: string;
  slug: string;
  bio?: string;
  image?: Image;
}

export const blogCategoryInputSchema = z.object({
  title: z.string().trim().min(1).max(120),
  slug: slugSchema,
  description: optionalText(1000),
});
export const blogCategoryUpdateSchema = updateSchemaOf(blogCategoryInputSchema);

export interface BlogCategory extends Persisted, SanityLinked {
  title: string;
  slug: string;
  description?: string;
}

export const blogInputSchema = z.object({
  title: z.string().trim().min(1).max(200),
  slug: slugSchema,
  excerpt: optionalText(500),
  mainImage: imageSchema.optional(),
  author: objectIdSchema.nullish(),
  categories: z.array(objectIdSchema).default([]),
  /**
   * Rich-text body. Migrated posts keep Sanity Portable Text blocks so the
   * storefront renderer keeps working; new posts may store the same shape.
   */
  body: z.array(z.record(z.string(), z.unknown())).default([]),
  isLatest: z.boolean().default(false),
  isPublished: z.boolean().default(true),
  publishedAt: z.coerce.date().optional(),
});
export const blogUpdateSchema = updateSchemaOf(blogInputSchema);

export interface Blog extends Persisted, SanityLinked {
  title: string;
  slug: string;
  excerpt?: string;
  mainImage?: Image;
  author?: string | BlogAuthor | null;
  categories: (string | BlogCategory)[];
  body: Record<string, unknown>[];
  isLatest: boolean;
  isPublished: boolean;
  publishedAt?: string;
}

/* ─────────────────────────── Physical stores ─────────────────────────── */

const dayHoursSchema = z.object({
  open: z
    .string()
    .regex(/^\d{2}:\d{2}$/)
    .default("09:00"),
  close: z
    .string()
    .regex(/^\d{2}:\d{2}$/)
    .default("18:00"),
  closed: z.boolean().default(false),
});

export const weekDays = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
] as const;

export const storeLocationInputSchema = z.object({
  name: z.string().trim().min(1).max(160),
  slug: slugSchema,
  description: optionalText(2000),
  image: imageSchema.optional(),
  address: z
    .object({
      house: optionalText(60),
      street: optionalText(160),
      city: optionalText(120),
      state: optionalText(120),
      zipCode: optionalText(20),
      country: optionalText(120),
    })
    .default({}),
  contact: z
    .object({
      email: z.email().optional(),
      phone: optionalText(40),
    })
    .default({}),
  coordinates: z
    .object({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
    })
    .optional(),
  hours: z.partialRecord(z.enum(weekDays), dayHoursSchema).default({}),
  features: z.array(z.string().trim().min(1).max(80)).default([]),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
});
export const storeLocationUpdateSchema = updateSchemaOf(storeLocationInputSchema);

export type StoreLocationInput = z.infer<typeof storeLocationInputSchema>;
export interface StoreLocation extends Persisted, SanityLinked, StoreLocationInput {}

/* ───────────────────────────── Store settings ───────────────────────────── */

export const storeSettingsSchema = z.object({
  currency: z.string().trim().length(3).default("USD"),
  currencySymbol: z.string().trim().min(1).max(4).default("$"),
  freeShippingThreshold: z.number().nonnegative().default(100),
  shippingFlatRate: z.number().nonnegative().default(10),
  taxRate: z.number().min(0).max(100).default(0),
  lowStockThreshold: z.number().int().nonnegative().default(10),
  loyaltyPointsPerDollar: z.number().nonnegative().default(1),
  loyaltyPointValue: z.number().nonnegative().default(0),
  supportEmail: z.email().optional(),
  supportPhone: optionalText(40),

  /* Marketplace sellers */
  /** Default commission GoFarm keeps on each seller sale, in percent. */
  sellerCommissionRate: z.number().min(0).max(100).default(10),
  /** Smallest payout a seller can request. */
  minWithdrawalAmount: z.number().nonnegative().default(50),
  /** Whether customers can apply to become sellers. */
  sellerRegistrationOpen: z.boolean().default(true),
  /** Publish seller products without an admin review. */
  sellerAutoApproveProducts: z.boolean().default(false),
  /**
   * Admin and seller panels ask before publishing, hiding, or changing a payment.
   * Deletes always ask.
   */
  confirmSensitiveActions: z.boolean().default(true),
});
export const storeSettingsUpdateSchema = updateSchemaOf(storeSettingsSchema);

export type StoreSettings = z.infer<typeof storeSettingsSchema> & Persisted;
