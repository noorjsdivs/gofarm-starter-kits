import { z } from "zod";
import type { ratingDistributionSchema } from "./catalog.js";
import { optionalText } from "./common.js";

/*
 * Orders, payments and reviews are still written by the storefront into Sanity.
 * The API reads and moderates those live documents; these are the shapes it serves.
 */

/* ─────────────────────────────── Enums ─────────────────────────────── */

export const orderStatuses = [
  "pending",
  "address_confirmed",
  "order_confirmed",
  "packed",
  "ready_for_delivery",
  "out_for_delivery",
  "delivered",
  "completed",
  "cancelled",
  "rescheduled",
  "failed_delivery",
] as const;
export const orderStatusSchema = z.enum(orderStatuses);
export type OrderStatus = z.infer<typeof orderStatusSchema>;

export const paymentStatuses = ["pending", "paid", "failed", "cancelled"] as const;
export const paymentStatusSchema = z.enum(paymentStatuses);
export type PaymentStatus = z.infer<typeof paymentStatusSchema>;

export const paymentMethods = [
  "cash_on_delivery",
  "stripe",
  "sslcommerz",
  "clerk",
  "card",
] as const;
export const paymentMethodSchema = z.enum(paymentMethods);
export type PaymentMethod = z.infer<typeof paymentMethodSchema>;

export const reviewStatuses = ["pending", "approved", "rejected"] as const;
export const reviewStatusSchema = z.enum(reviewStatuses);
export type ReviewStatus = z.infer<typeof reviewStatusSchema>;

/**
 * Allowed order status transitions — the API rejects anything else with 409.
 * `completed` and `cancelled` are terminal.
 */
export const ORDER_STATUS_FLOW: Readonly<Record<OrderStatus, readonly OrderStatus[]>> = {
  pending: ["address_confirmed", "order_confirmed", "cancelled"],
  address_confirmed: ["order_confirmed", "cancelled"],
  order_confirmed: ["packed", "cancelled"],
  packed: ["ready_for_delivery", "out_for_delivery", "cancelled"],
  ready_for_delivery: ["out_for_delivery", "cancelled"],
  out_for_delivery: ["delivered", "rescheduled", "failed_delivery"],
  rescheduled: ["out_for_delivery", "cancelled"],
  failed_delivery: ["rescheduled", "out_for_delivery", "cancelled"],
  delivered: ["completed"],
  completed: [],
  cancelled: [],
};

/** Statuses an order may move to next (empty for terminal or unknown statuses). */
export function nextOrderStatuses(status: string | null | undefined): readonly OrderStatus[] {
  return ORDER_STATUS_FLOW[status as OrderStatus] ?? [];
}

export function canTransitionOrder(from: string | null | undefined, to: OrderStatus): boolean {
  return nextOrderStatuses(from).includes(to);
}

/* ─────────────────────────────── Queries ─────────────────────────────── */

const page = z.coerce.number().int().min(1).default(1);
const limit = z.coerce.number().int().min(1).max(100).default(20);
const search = optionalText(100);

/** `a,b` or repeated `?k=a&k=b` → `["a","b"]`; empty → `undefined`. */
function csvOf<T extends z.ZodType>(item: T) {
  return z.preprocess((value) => {
    if (value === undefined || value === null) return undefined;
    const parts = (Array.isArray(value) ? value : [value])
      .flatMap((part) => String(part).split(","))
      .map((part) => part.trim())
      .filter(Boolean);
    return parts.length > 0 ? [...new Set(parts)] : undefined;
  }, z.array(item).optional());
}

/** ISO date or datetime. A bare `YYYY-MM-DD` upper bound covers that whole day (UTC). */
const fromDate = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z.coerce.date().optional(),
);
const toDate = z.preprocess((value) => {
  if (value === "") return undefined;
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return `${value}T23:59:59.999Z`;
  }
  return value;
}, z.coerce.date().optional());

const emptyAsUndefined = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (value === "" ? undefined : value), schema.optional());

export const orderSorts = ["newest", "oldest", "total-desc", "total-asc"] as const;

export const orderQuerySchema = z.object({
  page,
  limit,
  /** Order number, customer name or email. */
  search,
  /** One or more statuses, comma-separated. */
  status: csvOf(orderStatusSchema),
  paymentStatus: emptyAsUndefined(paymentStatusSchema),
  paymentMethod: emptyAsUndefined(paymentMethodSchema),
  from: fromDate,
  to: toDate,
  sort: z.enum(orderSorts).default("newest"),
});
export type OrderQuery = z.infer<typeof orderQuerySchema>;

export const orderStatusUpdateSchema = z.object({
  status: orderStatusSchema,
  /** Stored on the status-history entry; becomes the cancellation reason when cancelling. */
  note: optionalText(1000),
});
export type OrderStatusUpdate = z.infer<typeof orderStatusUpdateSchema>;

export const orderPaymentUpdateSchema = z.object({
  paymentStatus: paymentStatusSchema,
  note: optionalText(1000),
});
export type OrderPaymentUpdate = z.infer<typeof orderPaymentUpdateSchema>;

export const reviewSorts = ["newest", "oldest", "rating-desc", "rating-asc", "helpful"] as const;

export const reviewQuerySchema = z.object({
  page,
  limit,
  status: emptyAsUndefined(reviewStatusSchema),
  rating: emptyAsUndefined(z.coerce.number().int().min(1).max(5)),
  /** Review title, content or product name. */
  search,
  sort: z.enum(reviewSorts).default("newest"),
});
export type ReviewQuery = z.infer<typeof reviewQuerySchema>;

export const reviewModerationSchema = z.object({
  status: reviewStatusSchema,
  adminNotes: optionalText(2000),
});
export type ReviewModeration = z.infer<typeof reviewModerationSchema>;

export const paymentQuerySchema = z.object({
  page,
  limit,
  status: emptyAsUndefined(paymentStatusSchema),
  method: emptyAsUndefined(paymentMethodSchema),
  from: fromDate,
  to: toDate,
  /** Order number, customer name, email or transaction id. */
  search,
});
export type PaymentQuery = z.infer<typeof paymentQuerySchema>;

/* ──────────────────────────── Response shapes ──────────────────────────── */

/**
 * A product as referenced by an order or review. `_id` is the MongoDB product id
 * when the Sanity product has been migrated (matched via `legacySanityId`), else `null`.
 * Name/slug/image come from Mongo when matched, otherwise from Sanity.
 */
export interface LinkedProduct {
  _id: string | null;
  sanityId: string | null;
  name: string;
  slug: string | null;
  image: string | null;
}

export interface OrderListItem {
  /** Sanity document id — use it for `/orders/:id`. */
  _id: string;
  orderNumber: string;
  customerName: string;
  email: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod | null;
  totalPrice: number;
  currency: string;
  /** Total units across all lines. */
  itemCount: number;
  /** Number of distinct line items. */
  lineCount: number;
  orderDate: string;
  firstItemImage: string | null;
}

/**
 * Line money.
 *
 * Orders placed through `POST /orders/checkout` carry a per-line price snapshot
 * (`unitPrice`, `listPrice`, `discountPercent`, `lineTotal`) following the shared
 * pricing rule in `checkout.ts`: `listPrice = product.price`, `unitPrice =
 * price × (1 − discount/100)` per base unit, `lineTotal = unitPrice × quantity`.
 *
 * Legacy storefront orders store only a product reference and a quantity. For those,
 * prices are read from the product *now* using the old storefront cart semantics
 * (apps/web store.ts): `price` was charged per unit and `discount` % shown as a saving
 * on top — `listPrice = price × (1 + discount/100)`. See `OrderDetail.linePricing`
 * for whether they still reconcile with the order totals.
 */
export interface OrderLineItem {
  key: string;
  product: LinkedProduct;
  quantity: number;
  /** Undiscounted (gross) price per unit. */
  listPrice: number;
  /** Per-unit price charged at checkout. */
  unitPrice: number;
  /** Product discount percentage (0–100); `listPrice − unitPrice` per unit. */
  discountPercent: number;
  /** `unitPrice × quantity`. */
  lineTotal: number;
  /** Chosen weight option label (e.g. "1 kg"), when the order recorded one. */
  weight?: string;
}

export interface OrderStatusHistoryEntry {
  key: string | null;
  status: string;
  changedBy: string | null;
  changedByRole: string | null;
  changedAt: string | null;
  notes: string | null;
}

export interface OrderDetail {
  _id: string;
  orderNumber: string;
  status: OrderStatus;
  /** Where the order may go next, per `ORDER_STATUS_FLOW`. */
  allowedNextStatuses: OrderStatus[];
  orderDate: string;
  createdAt: string;
  updatedAt: string;
  customer: {
    name: string;
    email: string;
    phone: string | null;
    firebaseUid: string | null;
  };
  address: {
    name: string | null;
    address: string | null;
    city: string | null;
    state: string | null;
    zip: string | null;
  } | null;
  items: OrderLineItem[];
  linePricing: {
    /** `order`: every line has a stored price snapshot; `catalog`: current product prices. */
    source: "order" | "catalog";
    /** Σ lineTotal equals `subtotal − productDiscount` (to the cent). */
    reconciled: boolean;
    /** Σ lineTotal. */
    itemsTotal: number;
  };
  totals: {
    subtotal: number;
    tax: number;
    shipping: number;
    amountDiscount: number;
    productDiscount: number;
    businessDiscount: number;
    couponDiscount: number;
    total: number;
    currency: string;
  };
  coupon: {
    code: string;
    discountType: "percentage" | "fixed" | null;
    discountValue: number | null;
    discountAmount: number | null;
  } | null;
  payment: {
    method: PaymentMethod | null;
    status: PaymentStatus;
    paidAt: string | null;
    amountPaid: number | null;
    stripePaymentIntentId: string | null;
    stripeCheckoutSessionId: string | null;
    stripeCustomerId: string | null;
    sslcommerzTransactionId: string | null;
    sslcommerzBankTransactionId: string | null;
    sslcommerzValidationId: string | null;
    cardType: string | null;
    cardBrand: string | null;
    cardIssuer: string | null;
    invoice: { id: string | null; number: string | null; url: string | null } | null;
    refundAmount: number | null;
    refundedToWallet: boolean;
  };
  delivery: {
    addressConfirmedBy: string | null;
    addressConfirmedAt: string | null;
    orderConfirmedBy: string | null;
    orderConfirmedAt: string | null;
    packedBy: string | null;
    packedAt: string | null;
    packingNotes: string | null;
    assignedWarehouseBy: string | null;
    assignedWarehouseAt: string | null;
    dispatchedBy: string | null;
    dispatchedAt: string | null;
    assignedDeliverymanId: string | null;
    assignedDeliverymanName: string | null;
    deliveredBy: string | null;
    deliveredAt: string | null;
    deliveryNotes: string | null;
    deliveryAttempts: number;
    rescheduledDate: string | null;
    rescheduledReason: string | null;
  };
  cash: {
    collected: boolean;
    collectedAmount: number | null;
    collectedAt: string | null;
    submittedToAccounts: boolean;
    submittedBy: string | null;
    submittedAt: string | null;
    submissionStatus: string | null;
    submissionNotes: string | null;
    rejectionReason: string | null;
    receivedBy: string | null;
    receivedAt: string | null;
  };
  cancellation: {
    requested: boolean;
    requestedAt: string | null;
    requestReason: string | null;
    cancelledAt: string | null;
    cancelledBy: string | null;
    reason: string | null;
  };
  /** Newest first. */
  statusHistory: OrderStatusHistoryEntry[];
}

export interface OrderStats {
  total: number;
  byStatus: Record<OrderStatus, number>;
  /** Sum of `totalPrice` over orders with `paymentStatus = paid`. */
  revenue: number;
  paidOrders: number;
  /** Sum of `totalPrice` over unpaid (`pending`), non-cancelled orders. */
  pendingPaymentTotal: number;
  /** Orders placed since 00:00 UTC today. */
  ordersToday: number;
  /** `revenue / paidOrders` (0 when nothing is paid). */
  averageOrderValue: number;
  /** Currency of the most recent order (amounts are not converted). */
  currency: string;
}

export interface ReviewItem {
  /** Sanity document id — use it for `PATCH/DELETE /reviews/:id`. */
  _id: string;
  rating: number;
  title: string;
  content: string;
  status: ReviewStatus;
  isVerifiedPurchase: boolean;
  helpful: number;
  adminNotes: string | null;
  createdAt: string;
  updatedAt: string | null;
  approvedAt: string | null;
  approvedBy: string | null;
  product: LinkedProduct | null;
  user: { _id: string; name: string; email: string | null } | null;
}

export type RatingDistribution = z.infer<typeof ratingDistributionSchema>;

export interface ReviewStats {
  total: number;
  byStatus: Record<ReviewStatus, number>;
  /** Average rating of approved reviews, one decimal (0 when none). */
  averageApprovedRating: number;
  /** Distribution of approved reviews. */
  ratingDistribution: RatingDistribution;
}

export interface PaymentItem {
  orderId: string;
  orderNumber: string;
  customerName: string;
  email: string;
  method: PaymentMethod | null;
  status: PaymentStatus;
  amount: number;
  currency: string;
  paidAt: string | null;
  orderDate: string;
  /** Stripe payment intent, SSLCommerz transaction or bank transaction id. */
  transactionId: string | null;
  cardBrand: string | null;
  cardType: string | null;
}

export interface AmountCount {
  amount: number;
  count: number;
}

export interface PaymentStats {
  currency: string;
  /** Every order, grouped by its payment status. */
  byStatus: Record<PaymentStatus, AmountCount>;
  /** Paid orders only, grouped by payment method. */
  byMethod: Record<PaymentMethod, AmountCount>;
  /** Orders with a refund recorded (`refundAmount` or wallet refund). */
  refunds: AmountCount;
  /** Paid totals per UTC day for the last 30 days, oldest first, zero-filled. */
  daily: { date: string; amount: number; count: number }[];
}

/** Sanity document ids (orders and reviews are addressed by them). */
export const sanityIdParamsSchema = z.object({
  id: z
    .string()
    .trim()
    .min(1)
    .max(128)
    .regex(/^[A-Za-z0-9._-]+$/, "Invalid id"),
});
