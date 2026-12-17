import { z } from "zod";
import { optionalText } from "./common.js";
import { orderQuerySchema, type PaymentMethod } from "./orders.js";
import { applyDiscount } from "./utils.js";

/*
 * Checkout: cart quotes, order placement and payment sessions.
 *
 * The pricing rule below is the single source of truth for every client
 * (storefront, admin, mobile) and for the API, which recomputes every amount
 * server-side — clients never send prices or totals that are trusted.
 */

/* ─────────────────────────────── Money ─────────────────────────────── */

/** Amount → integer cents, immune to binary noise like `1.005 * 100 = 100.49999…`. */
export function toCents(amount: number): number {
  return Math.round(Number.parseFloat((amount * 100).toFixed(6)));
}

/** Round to cents. */
export function roundToCents(amount: number): number {
  return toCents(amount) / 100;
}

/* ─────────────────────────── Pricing rule ─────────────────────────── */

/**
 * Store-wide pricing constants, mirroring the storefront checkout
 * (apps/web components/checkout/CheckoutContent.tsx + components/shared/OrderSummary.tsx):
 *
 *  - shipping: free when the payable item total (after coupon) is **greater than** $100, else $10.
 *  - tax: `process.env.TAX_AMOUNT` read inside a client component is always undefined in the
 *    browser, so the storefront has always charged 0 tax.
 *  - business discount: the checkout's 2% business-account discount reads `data.user.isBusiness`
 *    from `/api/user/status`, which answers `{ userProfile }` — it has never applied, so 0 here.
 *
 * The API reads shipping and tax from the store settings (`GET /settings`); these are the
 * fallbacks and the defaults a new store starts with (the values the storefront always used).
 */
export const STOREFRONT_PRICING = {
  currency: "USD",
  freeShippingThreshold: 100,
  shippingFlatRate: 10,
  taxRate: 0,
  businessDiscountRate: 0,
} as const;

export interface PricingConfig {
  currency: string;
  /** Shipping is free when the item total after coupon/business discounts is strictly above this. */
  freeShippingThreshold: number;
  shippingFlatRate: number;
  /** Decimal rate (0.05 = 5%) applied to the item total after coupon/business discounts. */
  taxRate: number;
  /** Decimal rate applied to the item total after coupon, for business accounts. */
  businessDiscountRate: number;
}

/**
 * Price per BASE unit the customer pays — exactly what the product card shows:
 * `price × (1 − discount/100)`, rounded to cents.
 */
export function unitPriceOf(price: number, discountPercent = 0): number {
  return applyDiscount(price, discountPercent);
}

/**
 * A weight option expressed in base units of the product: selecting 1 kg of a product
 * priced per 500 g is quantity 2. Quantities are always in base units.
 */
export function weightToQuantity(weightNumericValue: number, baseWeight: number): number {
  return weightNumericValue / baseWeight;
}

/** `quantity` is a positive whole multiple of `step` (within float tolerance). */
export function isMultipleOfStep(quantity: number, step: number): boolean {
  if (!(step > 0) || !(quantity > 0)) return false;
  const multiple = quantity / step;
  const whole = Math.round(multiple);
  return whole >= 1 && Math.abs(multiple - whole) < 1e-6 * Math.max(1, whole);
}

export interface PricedLine {
  listPrice: number;
  unitPrice: number;
  discountPercent: number;
  quantity: number;
  /** `round2(unitPrice × quantity)` — what the customer pays for the line. */
  lineTotal: number;
  /** `round2(listPrice × quantity)` — the gross (undiscounted) line amount. */
  listLineTotal: number;
}

export function priceLine(input: {
  price: number;
  discountPercent?: number;
  quantity: number;
}): PricedLine {
  const discountPercent = Math.min(Math.max(input.discountPercent ?? 0, 0), 100);
  const listPrice = roundToCents(input.price);
  const unitPrice = unitPriceOf(listPrice, discountPercent);
  return {
    listPrice,
    unitPrice,
    discountPercent,
    quantity: input.quantity,
    lineTotal: toCents(unitPrice * input.quantity) / 100,
    listLineTotal: toCents(listPrice * input.quantity) / 100,
  };
}

export interface OrderTotals {
  /** Gross: Σ listPrice × qty. */
  subtotal: number;
  /** Σ (listPrice − unitPrice) × qty, i.e. `subtotal − itemsTotal`. */
  productDiscount: number;
  /** Σ lineTotal — what the items cost after product discounts. */
  itemsTotal: number;
  couponDiscount: number;
  businessDiscount: number;
  shipping: number;
  tax: number;
  /** `itemsTotal − couponDiscount − businessDiscount + shipping + tax`. */
  total: number;
}

/** Totals in integer cents, so `total` always equals the sum of its parts to the cent. */
export function computeTotals(
  lines: Pick<PricedLine, "lineTotal" | "listLineTotal">[],
  options: { couponDiscount?: number; isBusiness?: boolean; config?: PricingConfig } = {},
): OrderTotals {
  const config = options.config ?? STOREFRONT_PRICING;
  const itemsCents = lines.reduce((sum, line) => sum + toCents(line.lineTotal), 0);
  const subtotalCents = lines.reduce((sum, line) => sum + toCents(line.listLineTotal), 0);
  const couponCents = Math.min(toCents(options.couponDiscount ?? 0), itemsCents);
  const afterCoupon = itemsCents - couponCents;
  const businessCents = options.isBusiness
    ? Math.round(afterCoupon * config.businessDiscountRate)
    : 0;
  const payableItems = afterCoupon - businessCents;
  const shippingCents =
    lines.length === 0 || payableItems > toCents(config.freeShippingThreshold)
      ? 0
      : toCents(config.shippingFlatRate);
  const taxCents = Math.round(payableItems * config.taxRate);

  return {
    subtotal: subtotalCents / 100,
    productDiscount: (subtotalCents - itemsCents) / 100,
    itemsTotal: itemsCents / 100,
    couponDiscount: couponCents / 100,
    businessDiscount: businessCents / 100,
    shipping: shippingCents / 100,
    tax: taxCents / 100,
    total: (payableItems + shippingCents + taxCents) / 100,
  };
}

/* ────────────────────────────── Coupons ────────────────────────────── */

/** The coupon fields the rule needs (MongoDB coupon, ids as strings). */
export interface CouponRule {
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minimumOrderAmount?: number | null;
  maxDiscountAmount?: number | null;
  usageLimit?: number | null;
  usageLimitPerUser?: number | null;
  timesUsed?: number | null;
  startDate?: Date | string | null;
  expiryDate?: Date | string | null;
  isActive: boolean;
  firstOrderOnly?: boolean | null;
  applicableProducts?: string[];
  applicableCategories?: string[];
  excludedProducts?: string[];
}

export interface CouponContext {
  now?: Date;
  /** Payable item total after product discounts (Σ lineTotal) — what the coupon applies to. */
  itemsTotal: number;
  /** Product ids in the cart (same id space as the coupon's product lists). */
  productIds: string[];
  /** Category ids of those products. */
  categoryIds: string[];
  /** Signed-in customers only: orders they placed, and orders that used this coupon. */
  customerOrderCount?: number;
  customerCouponUses?: number;
}

export const couponRejections = [
  "NOT_FOUND",
  "INACTIVE",
  "NOT_STARTED",
  "EXPIRED",
  "USAGE_LIMIT_REACHED",
  "PER_USER_LIMIT_REACHED",
  "FIRST_ORDER_ONLY",
  "MINIMUM_NOT_MET",
  "EXCLUDED_PRODUCTS",
  "NOT_APPLICABLE",
] as const;
export type CouponRejection = (typeof couponRejections)[number];

export type CouponEvaluation =
  | { valid: true; discountAmount: number }
  | { valid: false; reason: CouponRejection; message: string };

/**
 * The storefront's coupon rules, check for check and in the same order:
 * excluded products void the coupon; applicable products/categories need at least one match;
 * the discount applies to the whole item total (percentage capped by `maxDiscountAmount`,
 * fixed capped at the total). Per-customer checks run only when the counts are provided.
 */
export function evaluateCoupon(coupon: CouponRule, context: CouponContext): CouponEvaluation {
  const reject = (reason: CouponRejection, message: string): CouponEvaluation => ({
    valid: false,
    reason,
    message,
  });
  const now = context.now ?? new Date();

  if (!coupon.isActive) return reject("INACTIVE", "This coupon is no longer active");
  if (coupon.startDate && new Date(coupon.startDate) > now) {
    return reject("NOT_STARTED", "This coupon is not yet active");
  }
  if (coupon.expiryDate && new Date(coupon.expiryDate) < now) {
    return reject("EXPIRED", "This coupon has expired");
  }
  if ((coupon.usageLimit ?? 0) > 0 && (coupon.timesUsed ?? 0) >= (coupon.usageLimit ?? 0)) {
    return reject("USAGE_LIMIT_REACHED", "This coupon has reached its usage limit");
  }
  if (
    (coupon.usageLimitPerUser ?? 0) > 0 &&
    context.customerCouponUses !== undefined &&
    context.customerCouponUses >= (coupon.usageLimitPerUser ?? 0)
  ) {
    return reject(
      "PER_USER_LIMIT_REACHED",
      "You have already used this coupon the maximum number of times",
    );
  }
  if (coupon.firstOrderOnly && (context.customerOrderCount ?? 0) > 0) {
    return reject("FIRST_ORDER_ONLY", "This coupon is only valid for first-time orders");
  }
  const minimum = coupon.minimumOrderAmount ?? 0;
  if (minimum > 0 && context.itemsTotal < minimum) {
    return reject("MINIMUM_NOT_MET", `Minimum order amount of $${minimum.toFixed(2)} required`);
  }
  if (context.productIds.length > 0) {
    const excluded = new Set(coupon.excludedProducts ?? []);
    if (context.productIds.some((id) => excluded.has(id))) {
      return reject("EXCLUDED_PRODUCTS", "Some items in your cart are excluded from this coupon");
    }
    const products = new Set(coupon.applicableProducts ?? []);
    if (products.size > 0 && !context.productIds.some((id) => products.has(id))) {
      return reject("NOT_APPLICABLE", "This coupon is not applicable to items in your cart");
    }
    const categories = new Set(coupon.applicableCategories ?? []);
    if (categories.size > 0 && !context.categoryIds.some((id) => categories.has(id))) {
      return reject("NOT_APPLICABLE", "This coupon is not applicable to items in your cart");
    }
  }

  const totalCents = toCents(context.itemsTotal);
  let discountCents: number;
  if (coupon.discountType === "percentage") {
    discountCents = Math.round((totalCents * coupon.discountValue) / 100);
    const cap = coupon.maxDiscountAmount ?? 0;
    if (cap > 0) discountCents = Math.min(discountCents, toCents(cap));
  } else {
    discountCents = Math.min(toCents(coupon.discountValue), totalCents);
  }
  return { valid: true, discountAmount: Math.max(discountCents, 0) / 100 };
}

/* ──────────────────────────── Requests ──────────────────────────── */

/** A Sanity document id or a MongoDB ObjectId. */
const documentId = z
  .string()
  .trim()
  .min(1)
  .max(128)
  .regex(/^[A-Za-z0-9._-]+$/, "Invalid id");

export const checkoutItemSchema = z.object({
  /** Sanity product id (storefront) or MongoDB product id. */
  productId: documentId,
  /** In base units; weight products: selectedWeight.numericValue / product.baseWeight. */
  quantity: z.number().positive().max(10_000),
  weightId: documentId.optional(),
  sizeId: documentId.optional(),
  colorId: documentId.optional(),
});
export type CheckoutItem = z.infer<typeof checkoutItemSchema>;

const couponCodeSchema = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z
    .string()
    .trim()
    .max(32)
    .transform((value) => value.toUpperCase())
    .optional(),
);

export const checkoutQuoteRequestSchema = z.object({
  items: z.array(checkoutItemSchema).min(1, "The cart is empty").max(100),
  couponCode: couponCodeSchema,
});
export type CheckoutQuoteRequest = z.infer<typeof checkoutQuoteRequestSchema>;

/**
 * Look a coupon code up against a cart (`POST /coupons/validate`). The cart is priced on
 * the server exactly as the checkout quote prices it — the client never sends amounts.
 */
export const couponLookupSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, "Coupon code is required")
    .max(32)
    .transform((value) => value.toUpperCase()),
  items: z.array(checkoutItemSchema).min(1, "The cart is empty").max(100),
});
export type CouponLookupRequest = z.infer<typeof couponLookupSchema>;

/** The verdict checkout would reach for this code and cart (same rules, same order). */
export type CouponLookupResult =
  | { valid: true; coupon: AppliedCouponSummary; itemsTotal: number; message: string }
  | { valid: false; reason: CouponRejection; itemsTotal: number; message: string };

export const shippingAddressSchema = z.object({
  name: z.string().trim().min(1).max(120),
  address: z.string().trim().min(1).max(300),
  city: z.string().trim().min(1).max(120),
  state: z.string().trim().max(120).default(""),
  zip: z.string().trim().min(1).max(20),
  phone: optionalText(40),
});
export type ShippingAddress = z.infer<typeof shippingAddressSchema>;

export const checkoutPaymentMethods = ["cash_on_delivery", "stripe", "sslcommerz"] as const;
export const checkoutPaymentMethodSchema = z.enum(checkoutPaymentMethods);
export type CheckoutPaymentMethod = z.infer<typeof checkoutPaymentMethodSchema>;

/**
 * Place an order. Unknown fields (e.g. a client-computed `totalAmount`) are stripped:
 * every amount is recomputed on the server. `expectedTotal` (the total the customer was
 * shown) is optional; when it no longer matches, the order is refused with `PRICE_CHANGED`.
 */
export const orderCheckoutRequestSchema = checkoutQuoteRequestSchema.extend({
  shippingAddress: shippingAddressSchema,
  paymentMethod: checkoutPaymentMethodSchema,
  /** One per checkout attempt; retries with the same key return the first result. */
  idempotencyKey: z.uuid(),
  expectedTotal: z.number().nonnegative().optional(),
});
export type OrderCheckoutRequest = z.infer<typeof orderCheckoutRequestSchema>;

export const paymentSessionRequestSchema = z.object({ orderId: documentId });
export type PaymentSessionRequest = z.infer<typeof paymentSessionRequestSchema>;

/** `GET /me/orders`. */
export const myOrderQuerySchema = orderQuerySchema.pick({
  page: true,
  limit: true,
  status: true,
  paymentStatus: true,
  sort: true,
});
export type MyOrderQuery = z.infer<typeof myOrderQuerySchema>;

/* ──────────────────────────── Responses ──────────────────────────── */

export const checkoutIssueCodes = [
  "NOT_FOUND",
  "UNAVAILABLE",
  "OUT_OF_STOCK",
  "INSUFFICIENT_STOCK",
  "INVALID_QUANTITY",
  "INVALID_WEIGHT",
  "INVALID_OPTION",
  "COUPON_INVALID",
  "PRICE_CHANGED",
] as const;
export type CheckoutIssueCode = (typeof checkoutIssueCodes)[number];

export interface CheckoutIssue {
  /** The cart line's `productId` as sent; `null` for cart-wide issues (coupon, price). */
  productId: string | null;
  code: CheckoutIssueCode;
  message: string;
  details?: Record<string, unknown>;
}

export interface CheckoutOptionLabel {
  id: string;
  label: string;
}

export interface CheckoutQuoteLine {
  /** As sent by the client. */
  productId: string;
  /** MongoDB product id (`null` when the product was not found). */
  mongoId: string | null;
  /** Sanity product id — what storefront orders reference. */
  sanityId: string | null;
  name: string;
  slug: string | null;
  image: string | null;
  /** Base units (fractional for weight products). */
  quantity: number;
  /** `product.price` per base unit. */
  listPrice: number;
  /** `listPrice × (1 − discount%)` per base unit — what the product card shows. */
  unitPrice: number;
  discountPercent: number;
  /** `unitPrice × quantity` (0 when the line is not available). */
  lineTotal: number;
  stock: number;
  /** In stock and valid — only available lines count towards the totals. */
  available: boolean;
  weight: (CheckoutOptionLabel & { quantityStep: number }) | null;
  size: CheckoutOptionLabel | null;
  color: CheckoutOptionLabel | null;
}

export interface AppliedCouponSummary {
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  discountAmount: number;
}

export interface CheckoutQuote extends OrderTotals {
  lines: CheckoutQuoteLine[];
  coupon: AppliedCouponSummary | null;
  currency: string;
  issues: CheckoutIssue[];
  /** No issues: this cart can be ordered as quoted. */
  valid: boolean;
}

export type CheckoutPayment =
  | { type: "redirect"; provider: "stripe" | "sslcommerz"; url: string }
  | { type: "none" }
  /** The order exists but the gateway session could not be created; retry via `/payments/*`. */
  | { type: "failed"; provider: "stripe" | "sslcommerz"; message: string };

export interface OrderCheckoutResult {
  /** Sanity order id. */
  orderId: string;
  orderNumber: string;
  total: number;
  currency: string;
  paymentMethod: PaymentMethod;
  totals: OrderTotals;
  payment: CheckoutPayment;
}

export interface PaymentSessionResult {
  orderId: string;
  provider: "stripe" | "sslcommerz";
  url: string;
  /** Stripe Checkout Session id / SSLCommerz transaction id. */
  sessionId: string;
}
