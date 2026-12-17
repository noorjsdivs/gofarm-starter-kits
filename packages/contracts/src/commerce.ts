import { z } from "zod";
import {
  type Image,
  imageSchema,
  objectIdSchema,
  optionalText,
  type Persisted,
  type SanityLinked,
  type UserRole,
  userRoleSchema,
} from "./common.js";

/* ─────────────────────────────── Coupons ─────────────────────────────── */

export const discountTypes = ["percentage", "fixed"] as const;

export const couponInputSchema = z
  .object({
    code: z
      .string()
      .trim()
      .min(3)
      .max(32)
      .regex(/^[A-Z0-9_-]+$/i, "Letters, numbers, - and _ only")
      .transform((value) => value.toUpperCase()),
    name: z.string().trim().min(1).max(120),
    description: optionalText(1000),
    discountType: z.enum(discountTypes),
    discountValue: z.number().positive(),
    minimumOrderAmount: z.number().nonnegative().default(0),
    maxDiscountAmount: z.number().nonnegative().optional(),
    usageLimit: z.number().int().positive().optional(),
    usageLimitPerUser: z.number().int().positive().optional(),
    startDate: z.coerce.date().optional(),
    expiryDate: z.coerce.date().optional(),
    applicableProducts: z.array(objectIdSchema).default([]),
    applicableCategories: z.array(objectIdSchema).default([]),
    excludedProducts: z.array(objectIdSchema).default([]),
    firstOrderOnly: z.boolean().default(false),
    isActive: z.boolean().default(true),
    isPublic: z.boolean().default(false),
  })
  .refine((coupon) => coupon.discountType !== "percentage" || coupon.discountValue <= 100, {
    path: ["discountValue"],
    message: "A percentage discount cannot exceed 100",
  })
  .refine(
    (coupon) => !coupon.startDate || !coupon.expiryDate || coupon.startDate < coupon.expiryDate,
    { path: ["expiryDate"], message: "Expiry must be after the start date" },
  );

export const couponUpdateSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  description: optionalText(1000),
  discountValue: z.number().positive().optional(),
  minimumOrderAmount: z.number().nonnegative().optional(),
  maxDiscountAmount: z.number().nonnegative().optional(),
  usageLimit: z.number().int().positive().optional(),
  usageLimitPerUser: z.number().int().positive().optional(),
  startDate: z.coerce.date().optional(),
  expiryDate: z.coerce.date().optional(),
  firstOrderOnly: z.boolean().optional(),
  isActive: z.boolean().optional(),
  isPublic: z.boolean().optional(),
});

export interface Coupon extends Persisted, SanityLinked {
  code: string;
  name: string;
  description?: string;
  discountType: (typeof discountTypes)[number];
  discountValue: number;
  minimumOrderAmount: number;
  maxDiscountAmount?: number;
  usageLimit?: number;
  usageLimitPerUser?: number;
  timesUsed: number;
  startDate?: string;
  expiryDate?: string;
  applicableProducts: string[];
  applicableCategories: string[];
  excludedProducts: string[];
  firstOrderOnly: boolean;
  isActive: boolean;
  isPublic: boolean;
}

/* ──────────────────────────────── Users ──────────────────────────────── */

export const userProfileUpdateSchema = z.object({
  displayName: optionalText(120),
  phone: optionalText(40),
  avatar: imageSchema.optional(),
});

export const userAdminUpdateSchema = z.object({
  role: userRoleSchema.optional(),
  isActive: z.boolean().optional(),
});

export const userQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().max(100).optional(),
  role: userRoleSchema.optional(),
});

export interface User extends Persisted {
  firebaseUid: string;
  email: string;
  displayName?: string;
  phone?: string;
  avatar?: Image;
  role: UserRole;
  isActive: boolean;
  lastLoginAt?: string;
}

/* ─────────────────────────────── Uploads ─────────────────────────────── */

export const uploadFolders = [
  "products",
  "categories",
  "brands",
  "banners",
  "blogs",
  "stores",
  "users",
  "sellers",
  "misc",
] as const;
export const uploadFolderSchema = z.enum(uploadFolders);
export type UploadFolder = z.infer<typeof uploadFolderSchema>;

/** Signed parameters a browser needs to upload straight to ImageKit. */
export interface ImageKitAuthParams {
  token: string;
  expire: number;
  signature: string;
  publicKey: string;
  urlEndpoint: string;
  /** Folder the client must upload into (server-chosen). */
  folder: string;
}

export type UploadedImage = Image & { fileId: string; filePath: string };
