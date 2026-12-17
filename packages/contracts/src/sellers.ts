import { z } from "zod";
import { productInputSchema } from "./catalog.js";
import {
  booleanish,
  commaListSchema,
  imageSchema,
  objectIdSchema,
  optionalText,
  type Persisted,
  slugSchema,
  updateSchemaOf,
} from "./common.js";

/*
 * Sellers (multi-vendor marketplace).
 *
 * A signed-in customer applies to sell; an admin approves the shop. An approved
 * seller lists products, which go live once an admin approves each one. Every
 * seller item on an order becomes a *sale* in the seller's ledger with the
 * commission rate snapshotted at checkout:
 *
 *   gross      = the line total the customer paid for the item (price after the
 *                product's own discount × quantity; coupons and shipping are the
 *                platform's and do not reduce it)
 *   commission = gross × commissionRate / 100      (kept by GoFarm)
 *   net        = gross − commission                (owed to the seller)
 *
 * A sale is `pending` until its order is delivered (or completed) AND paid, then
 * `available`; a cancelled order, or a failed/cancelled payment, makes it `cancelled`.
 *
 *   available balance = Σ net of available sales − Σ withdrawals that are pending,
 *                       approved or paid
 *
 * Sellers withdraw from the available balance (at least `minWithdrawalAmount`);
 * an admin approves the request and marks it paid once the money is sent.
 */

/* ─────────────────────────────── Enums ─────────────────────────────── */

export const sellerStatuses = ["pending", "approved", "rejected", "suspended"] as const;
export const sellerStatusSchema = z.enum(sellerStatuses);
export type SellerStatus = z.infer<typeof sellerStatusSchema>;

export const productApprovalStatuses = ["approved", "pending", "rejected"] as const;
export const productApprovalStatusSchema = z.enum(productApprovalStatuses);
export type ProductApprovalStatus = z.infer<typeof productApprovalStatusSchema>;

export const sellerSaleStatuses = ["pending", "available", "cancelled"] as const;
export const sellerSaleStatusSchema = z.enum(sellerSaleStatuses);
export type SellerSaleStatus = z.infer<typeof sellerSaleStatusSchema>;

export const withdrawalStatuses = ["pending", "approved", "paid", "rejected"] as const;
export const withdrawalStatusSchema = z.enum(withdrawalStatuses);
export type WithdrawalStatus = z.infer<typeof withdrawalStatusSchema>;

export const payoutMethods = ["bank_transfer", "mobile_banking", "paypal"] as const;
export const payoutMethodSchema = z.enum(payoutMethods);
export type PayoutMethod = z.infer<typeof payoutMethodSchema>;

export const sellerBusinessTypes = ["individual", "farm", "company"] as const;

/* ───────────────────────────── Seller shop ───────────────────────────── */

const addressSchema = z.object({
  street: optionalText(200),
  city: optionalText(100),
  state: optionalText(100),
  postalCode: optionalText(20),
  country: optionalText(100),
});

const sellerProfileSchema = z.object({
  storeName: z.string().trim().min(2).max(80),
  description: z
    .string()
    .trim()
    .min(20, "Tell customers about your shop (20+ characters)")
    .max(2000),
  businessType: z.enum(sellerBusinessTypes).default("individual"),
  contactEmail: z.email(),
  contactPhone: z.string().trim().min(6).max(40),
  address: addressSchema.default({}),
  logo: imageSchema.nullish(),
  banner: imageSchema.nullish(),
});

/** `POST /sellers/apply` — a signed-in customer asks to sell. */
export const sellerApplicationSchema = sellerProfileSchema.extend({
  acceptTerms: z.literal(true, { error: "Accept the seller terms to continue" }),
});
export type SellerApplicationInput = z.input<typeof sellerApplicationSchema>;

/** `PATCH /sellers/me` — the seller edits their shop. The store name is fixed once approved. */
export const sellerProfileUpdateSchema = updateSchemaOf(sellerProfileSchema).extend({
  payout: z
    .object({
      method: payoutMethodSchema,
      accountName: z.string().trim().min(2).max(120),
      accountNumber: z.string().trim().min(3).max(60),
      bankName: optionalText(120),
      branch: optionalText(120),
      provider: optionalText(60),
    })
    .optional(),
});

/** `PATCH /sellers/:id/status` — admin decision on a shop. */
export const sellerStatusUpdateSchema = z
  .object({
    status: z.enum(["approved", "rejected", "suspended"]),
    reason: optionalText(500),
  })
  .refine((value) => value.status === "approved" || Boolean(value.reason), {
    message: "Give the seller a reason",
    path: ["reason"],
  });

/** `PATCH /sellers/:id` — admin edits to a shop. `commissionRate: null` uses the store default. */
export const sellerAdminUpdateSchema = z.object({
  commissionRate: z.number().min(0).max(100).nullable().optional(),
  isFeatured: z.boolean().optional(),
});

export const sellerQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: sellerStatusSchema.optional(),
  search: z.string().trim().max(100).optional(),
});
export type SellerQuery = z.infer<typeof sellerQuerySchema>;

export interface SellerPayoutDetails {
  method: PayoutMethod;
  accountName: string;
  accountNumber: string;
  bankName?: string;
  branch?: string;
  provider?: string;
}

export interface Seller extends Persisted {
  firebaseUid: string;
  storeName: string;
  slug: string;
  description: string;
  businessType: (typeof sellerBusinessTypes)[number];
  contactEmail: string;
  contactPhone: string;
  address: z.infer<typeof addressSchema>;
  logo?: z.infer<typeof imageSchema> | null;
  banner?: z.infer<typeof imageSchema> | null;
  status: SellerStatus;
  statusReason?: string;
  /** Overrides the store's default when set. */
  commissionRate?: number | null;
  /** The rate that applies now (override or store default). */
  effectiveCommissionRate: number;
  isFeatured: boolean;
  payout?: SellerPayoutDetails | null;
  appliedAt: string;
  approvedAt?: string;
  approvedBy?: string;
}

/** What the public sees on a product ("Sold by …") and a shop page. */
export interface PublicSeller {
  _id: string;
  storeName: string;
  slug: string;
  logo?: z.infer<typeof imageSchema> | null;
}

/* ───────────────────────────── Seller products ───────────────────────────── */

/**
 * `POST /sellers/me/products`. The seller cannot feature products, set ratings or
 * touch approval; new products wait for an admin unless the store auto-approves.
 */
export const sellerProductInputSchema = productInputSchema
  .omit({
    isFeatured: true,
    isPublished: true,
    profitMargin: true,
    enableRatingsManagement: true,
    averageRating: true,
    totalReviews: true,
    ratingDistribution: true,
    seoTitle: true,
    seoDescription: true,
    status: true,
  })
  .extend({
    slug: slugSchema.optional(),
    images: z.array(imageSchema).min(1, "Add at least one photo").max(12),
    categories: z.array(objectIdSchema).min(1, "Pick at least one category"),
  });
export type SellerProductInput = z.input<typeof sellerProductInputSchema>;

export const sellerProductUpdateSchema = updateSchemaOf(
  productInputSchema.omit({
    isFeatured: true,
    profitMargin: true,
    enableRatingsManagement: true,
    averageRating: true,
    totalReviews: true,
    ratingDistribution: true,
    seoTitle: true,
    seoDescription: true,
    status: true,
  }),
);

export const sellerProductQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  approval: productApprovalStatusSchema.optional(),
  /** `true`: live on the storefront; `false`: hidden. */
  published: booleanish.optional(),
  /** At or below the store's `lowStockThreshold`. */
  lowStock: booleanish.optional(),
  search: z.string().trim().max(100).optional(),
});

/** `PATCH /products/:id/approval` — admin decision on a seller's product. */
export const productApprovalSchema = z
  .object({
    status: z.enum(["approved", "rejected"]),
    reason: optionalText(500),
  })
  .refine((value) => value.status === "approved" || Boolean(value.reason), {
    message: "Tell the seller what to fix",
    path: ["reason"],
  });

/* ───────────────────────────── Sales & wallet ───────────────────────────── */

export interface SellerSale extends Persisted {
  seller: string;
  orderId: string;
  orderNumber: string;
  orderStatus: string;
  paymentStatus: string;
  orderDate: string;
  product: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  gross: number;
  commissionRate: number;
  commission: number;
  net: number;
  status: SellerSaleStatus;
  settledAt?: string;
}

export const sellerSaleQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: sellerSaleStatusSchema.optional(),
  /** Order number or product name. */
  search: z.string().trim().max(100).optional(),
});

export interface SellerWallet {
  currency: string;
  /** Withdrawable now. */
  available: number;
  /** Earned on orders not yet delivered and paid. */
  pending: number;
  /** Requested or approved, not yet paid out. */
  inWithdrawal: number;
  withdrawn: number;
  /** Net earned on every sale that was not cancelled. */
  lifetimeNet: number;
  lifetimeGross: number;
  lifetimeCommission: number;
  commissionRate: number;
  minWithdrawalAmount: number;
  /** Stock at or below this counts as low (store setting). */
  lowStockThreshold: number;
  /** A seller has at most one open request at a time. */
  hasOpenWithdrawal: boolean;
}

export interface SellerDashboard {
  seller: Seller;
  wallet: SellerWallet;
  products: { total: number; live: number; pending: number; rejected: number; lowStock: number };
  sales: { orders: number; units: number; gross: number; commission: number; net: number };
  /** Net earned per month, oldest first (last 6 months, including this one). */
  monthly: { month: string; gross: number; net: number; orders: number }[];
  topProducts: { productId: string; name: string; units: number; gross: number }[];
  recentSales: SellerSale[];
}

/* ───────────────────────────── Withdrawals ───────────────────────────── */

/** `POST /sellers/me/withdrawals` */
export const withdrawalRequestSchema = z.object({
  amount: z.number().positive().multipleOf(0.01),
  note: optionalText(500),
});

/** `PATCH /withdrawals/:id` — admin moves a request on. */
export const withdrawalUpdateSchema = z
  .object({
    status: z.enum(["approved", "paid", "rejected"]),
    reference: optionalText(120),
    note: optionalText(500),
  })
  .refine((value) => value.status !== "rejected" || Boolean(value.note), {
    message: "Tell the seller why",
    path: ["note"],
  });

export const withdrawalQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  /** One status or several, comma-separated (`pending,approved` = open requests). */
  status: commaListSchema(withdrawalStatusSchema, withdrawalStatuses.length),
  seller: objectIdSchema.optional(),
});

export interface Withdrawal extends Persisted {
  seller: string | (PublicSeller & { contactEmail?: string });
  amount: number;
  currency: string;
  status: WithdrawalStatus;
  payout: SellerPayoutDetails;
  note?: string;
  adminNote?: string;
  reference?: string;
  processedBy?: string;
  processedAt?: string;
  paidAt?: string;
}

/** Rows of the admin sellers list carry their numbers. */
export interface SellerListItem extends Seller {
  stats: { products: number; liveProducts: number; gross: number; net: number; available: number };
}

export const sellerSlugParamsSchema = z.object({ slug: slugSchema });

/** `GET /sellers/public/:slug/products` and friends reuse catalog paging. */
export const publicSellerQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(60).default(24),
  featured: booleanish.optional(),
});
