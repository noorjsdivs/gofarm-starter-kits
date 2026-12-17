import {
  type Coupon,
  computeTotals,
  evaluateCoupon,
  nextOrderStatuses,
  type OrderDetail,
  type OrderLineItem,
  type PricingConfig,
  priceLine,
  type ReviewItem,
  roundToCents,
  type SellerSale,
  type SellerWallet,
} from "@gofarm/contracts";
import { byId, products, storeSettings } from "./catalog.js";
import { ids } from "./ids.js";
import { seller } from "./seller.js";

/* ──────────────────────────────── Coupon ──────────────────────────────── */

export const coupon: Coupon = {
  _id: ids.coupon,
  sanityId: null,
  code: "WELCOME10",
  name: "Welcome 10%",
  description: "10% off a first order of $20 or more, up to $20.",
  discountType: "percentage",
  discountValue: 10,
  minimumOrderAmount: 20,
  maxDiscountAmount: 20,
  usageLimit: 500,
  usageLimitPerUser: 1,
  timesUsed: 1,
  startDate: "2026-12-01T00:00:00.000Z",
  expiryDate: "2027-12-31T23:59:59.000Z",
  applicableProducts: [],
  applicableCategories: [],
  excludedProducts: [],
  firstOrderOnly: true,
  isActive: true,
  isPublic: true,
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-14T09:12:00.000Z",
};

/* ──────────────────────────────── Order ──────────────────────────────── */

/**
 * The cart behind the sample order. Quantities are in BASE units of each product:
 * 1 kg of strawberries priced per 500 g is quantity 2.
 */
const cart = [
  { productId: ids.products.tomatoes, quantity: 2, weight: "1kg" },
  { productId: ids.products.strawberries, quantity: 2, weight: "1kg" },
  { productId: ids.products.honey, quantity: 1 },
] as const;

/** The store settings as the pricing rule reads them (taxRate as a decimal). */
export const pricingConfig: PricingConfig = {
  currency: storeSettings.currency,
  freeShippingThreshold: storeSettings.freeShippingThreshold,
  shippingFlatRate: storeSettings.shippingFlatRate,
  taxRate: storeSettings.taxRate / 100,
  businessDiscountRate: 0,
};

/** Each line priced with the shared rule from @gofarm/contracts (`priceLine`). */
const priced = cart.map((item) => {
  const product = byId(products, item.productId);
  return {
    item,
    product,
    line: priceLine({
      price: product.price,
      discountPercent: product.discount,
      quantity: item.quantity,
    }),
  };
});

const itemsTotal = priced.reduce((sum, { line }) => sum + line.lineTotal, 0);

const couponResult = evaluateCoupon(coupon, {
  now: new Date("2026-12-14T09:12:00.000Z"),
  itemsTotal: roundToCents(itemsTotal),
  productIds: cart.map((item) => item.productId),
  categoryIds: [],
  customerOrderCount: 0,
  customerCouponUses: 0,
});
if (!couponResult.valid) throw new Error(`Sample coupon rejected: ${couponResult.message}`);

const totals = computeTotals(
  priced.map(({ line }) => line),
  { couponDiscount: couponResult.discountAmount, config: pricingConfig },
);

const items: OrderLineItem[] = priced.map(({ item, product, line }, index) => ({
  key: `line-${index + 1}`,
  product: {
    _id: product._id,
    sanityId: product.sanityId ?? null,
    name: product.name,
    slug: product.slug,
    image: product.images[0]?.url ?? null,
  },
  quantity: line.quantity,
  listPrice: line.listPrice,
  unitPrice: line.unitPrice,
  discountPercent: line.discountPercent,
  lineTotal: line.lineTotal,
  ...("weight" in item ? { weight: item.weight } : {}),
}));

const customer = {
  name: "Sam Shopper",
  email: "shopper@gofarm.test",
  phone: "+1 555 0123",
  firebaseUid: "demo-shopper-uid",
};

/**
 * A cash-on-delivery order that was delivered and paid. Orders are addressed by their
 * Sanity document id in the full version, which is why `_id` is not an ObjectId.
 */
export const order: OrderDetail = {
  _id: "order-sample-0001",
  orderNumber: "GF-2026-0001",
  status: "delivered",
  allowedNextStatuses: [...nextOrderStatuses("delivered")],
  orderDate: "2026-12-14T09:12:00.000Z",
  createdAt: "2026-12-14T09:12:00.000Z",
  updatedAt: "2026-12-15T16:40:00.000Z",
  customer,
  address: {
    name: customer.name,
    address: "221 Market Street",
    city: "Springfield",
    state: "Valley County",
    zip: "00000",
  },
  items,
  linePricing: {
    source: "order",
    reconciled: true,
    itemsTotal: totals.itemsTotal,
  },
  totals: {
    subtotal: totals.subtotal,
    tax: totals.tax,
    shipping: totals.shipping,
    amountDiscount: totals.couponDiscount,
    productDiscount: totals.productDiscount,
    businessDiscount: totals.businessDiscount,
    couponDiscount: totals.couponDiscount,
    total: totals.total,
    currency: pricingConfig.currency,
  },
  coupon: {
    code: coupon.code,
    discountType: coupon.discountType,
    discountValue: coupon.discountValue,
    discountAmount: totals.couponDiscount,
  },
  payment: {
    method: "cash_on_delivery",
    status: "paid",
    paidAt: "2026-12-15T16:40:00.000Z",
    amountPaid: totals.total,
    stripePaymentIntentId: null,
    stripeCheckoutSessionId: null,
    stripeCustomerId: null,
    sslcommerzTransactionId: null,
    sslcommerzBankTransactionId: null,
    sslcommerzValidationId: null,
    cardType: null,
    cardBrand: null,
    cardIssuer: null,
    invoice: null,
    refundAmount: null,
    refundedToWallet: false,
  },
  delivery: {
    addressConfirmedBy: "ops@gofarm.test",
    addressConfirmedAt: "2026-12-14T10:00:00.000Z",
    orderConfirmedBy: "ops@gofarm.test",
    orderConfirmedAt: "2026-12-14T10:05:00.000Z",
    packedBy: "ops@gofarm.test",
    packedAt: "2026-12-15T08:30:00.000Z",
    packingNotes: "Strawberries packed on top.",
    assignedWarehouseBy: null,
    assignedWarehouseAt: null,
    dispatchedBy: "ops@gofarm.test",
    dispatchedAt: "2026-12-15T12:00:00.000Z",
    assignedDeliverymanId: "rider-01",
    assignedDeliverymanName: "Riley Rider",
    deliveredBy: "rider-01",
    deliveredAt: "2026-12-15T16:40:00.000Z",
    deliveryNotes: "Left with the customer.",
    deliveryAttempts: 1,
    rescheduledDate: null,
    rescheduledReason: null,
  },
  cash: {
    collected: true,
    collectedAmount: totals.total,
    collectedAt: "2026-12-15T16:40:00.000Z",
    submittedToAccounts: false,
    submittedBy: null,
    submittedAt: null,
    submissionStatus: null,
    submissionNotes: null,
    rejectionReason: null,
    receivedBy: null,
    receivedAt: null,
  },
  cancellation: {
    requested: false,
    requestedAt: null,
    requestReason: null,
    cancelledAt: null,
    cancelledBy: null,
    reason: null,
  },
  // Newest first.
  statusHistory: [
    {
      key: "h5",
      status: "delivered",
      changedBy: "rider-01",
      changedByRole: "deliveryman",
      changedAt: "2026-12-15T16:40:00.000Z",
      notes: "Cash collected.",
    },
    {
      key: "h4",
      status: "out_for_delivery",
      changedBy: "ops@gofarm.test",
      changedByRole: "employee",
      changedAt: "2026-12-15T12:00:00.000Z",
      notes: null,
    },
    {
      key: "h3",
      status: "packed",
      changedBy: "ops@gofarm.test",
      changedByRole: "employee",
      changedAt: "2026-12-15T08:30:00.000Z",
      notes: null,
    },
    {
      key: "h2",
      status: "order_confirmed",
      changedBy: "ops@gofarm.test",
      changedByRole: "employee",
      changedAt: "2026-12-14T10:05:00.000Z",
      notes: null,
    },
    {
      key: "h1",
      status: "pending",
      changedBy: customer.email,
      changedByRole: "user",
      changedAt: "2026-12-14T09:12:00.000Z",
      notes: "Order placed.",
    },
  ],
};

/* ──────────────────────────────── Reviews ──────────────────────────────── */

const linked = (productId: string) => {
  const product = byId(products, productId);
  return {
    _id: product._id,
    sanityId: product.sanityId ?? null,
    name: product.name,
    slug: product.slug,
    image: product.images[0]?.url ?? null,
  };
};

export const reviews: ReviewItem[] = [
  {
    _id: "review-sample-0001",
    rating: 5,
    title: "Sweetest tomatoes I've had",
    content: "Low acid and really sweet. We ate half of them sliced with salt before dinner.",
    status: "approved",
    isVerifiedPurchase: true,
    helpful: 4,
    adminNotes: null,
    createdAt: "2026-12-16T08:00:00.000Z",
    updatedAt: "2026-12-16T09:00:00.000Z",
    approvedAt: "2026-12-16T09:00:00.000Z",
    approvedBy: "admin@gofarm.test",
    product: linked(ids.products.tomatoes),
    user: { _id: "demo-shopper-uid", name: customer.name, email: customer.email },
  },
  {
    // Waiting for moderation: it does not count towards the product's rating yet.
    _id: "review-sample-0002",
    rating: 5,
    title: "Picked ripe, tastes like it",
    content: "Deep red all the way through and none were bruised on arrival.",
    status: "pending",
    isVerifiedPurchase: true,
    helpful: 0,
    adminNotes: null,
    createdAt: "2026-12-16T20:05:00.000Z",
    updatedAt: null,
    approvedAt: null,
    approvedBy: null,
    product: linked(ids.products.strawberries),
    user: { _id: "demo-shopper-uid", name: customer.name, email: customer.email },
  },
];

/* ──────────────────────────── Seller ledger and wallet ──────────────────────────── */

/**
 * Every seller line of the order becomes a sale in the seller's ledger:
 *   gross = lineTotal, commission = gross × rate / 100, net = gross − commission.
 * The order is delivered and paid, so both sales are `available`.
 */
export const sellerSales: SellerSale[] = order.items
  .filter((line) => {
    const product = byId(products, line.product._id ?? "");
    return typeof product.seller === "object" && product.seller?._id === seller._id;
  })
  .map((line) => {
    const commissionRate = seller.effectiveCommissionRate;
    const commission = roundToCents((line.lineTotal * commissionRate) / 100);
    const saleId =
      line.product._id === ids.products.tomatoes ? ids.sales.tomatoes : ids.sales.strawberries;
    return {
      _id: saleId,
      seller: seller._id,
      orderId: order._id,
      orderNumber: order.orderNumber,
      orderStatus: order.status,
      paymentStatus: order.payment.status,
      orderDate: order.orderDate,
      product: line.product._id ?? "",
      productName: line.product.name,
      quantity: line.quantity,
      unitPrice: line.unitPrice,
      gross: line.lineTotal,
      commissionRate,
      commission,
      net: roundToCents(line.lineTotal - commission),
      status: "available",
      settledAt: order.payment.paidAt ?? undefined,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    } satisfies SellerSale;
  });

const sum = (pick: (sale: SellerSale) => number) =>
  roundToCents(sellerSales.reduce((total, sale) => total + pick(sale), 0));

export const sellerWallet: SellerWallet = {
  currency: storeSettings.currency,
  available: sum((sale) => (sale.status === "available" ? sale.net : 0)),
  pending: sum((sale) => (sale.status === "pending" ? sale.net : 0)),
  inWithdrawal: 0,
  withdrawn: 0,
  lifetimeNet: sum((sale) => sale.net),
  lifetimeGross: sum((sale) => sale.gross),
  lifetimeCommission: sum((sale) => sale.commission),
  commissionRate: seller.effectiveCommissionRate,
  minWithdrawalAmount: storeSettings.minWithdrawalAmount,
  lowStockThreshold: storeSettings.lowStockThreshold,
  hasOpenWithdrawal: false,
};
