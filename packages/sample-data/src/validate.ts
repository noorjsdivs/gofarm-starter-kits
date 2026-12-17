/**
 * Checks every sample record against the real Zod contracts in @gofarm/contracts,
 * plus the rules the API enforces (prices, totals, ledger, ratings).
 * Runs after every build of this package; exits with code 1 on the first problem list.
 *
 *   pnpm validate:data
 */
import {
  applyDiscount,
  brandInputSchema,
  categoryInputSchema,
  computeTotals,
  couponInputSchema,
  type Image,
  nextOrderStatuses,
  orderStatusSchema,
  paymentMethodSchema,
  paymentStatusSchema,
  priceLine,
  productInputSchema,
  productVariantInputSchema,
  reviewStatusSchema,
  roundToCents,
  sellerApplicationSchema,
  sellerProductInputSchema,
  sellerProfileUpdateSchema,
  storeSettingsSchema,
  weightInputSchema,
} from "@gofarm/contracts";
import type { z } from "zod";
import {
  brands,
  byId,
  categories,
  pricingConfig,
  products,
  productVariants,
  reviews,
  storeSettings,
  weights,
} from "./index.js";
import { coupon, order, sellerSales, sellerWallet } from "./orders.js";
import { seller } from "./seller.js";

const problems: string[] = [];
let checks = 0;

function parse(label: string, schema: z.ZodType, value: unknown) {
  checks += 1;
  const result = schema.safeParse(value);
  if (!result.success) {
    for (const issue of result.error.issues) {
      problems.push(`${label}: ${issue.path.join(".") || "(root)"} — ${issue.message}`);
    }
  }
}

function expect(label: string, condition: boolean, detail = "") {
  checks += 1;
  if (!condition) problems.push(`${label}${detail ? `: ${detail}` : ""}`);
}

/** A populated reference (`{ _id, … }`) or a bare id → the id, as input schemas take it. */
const idOf = (value: string | { _id: string } | null | undefined) =>
  value == null ? value : typeof value === "string" ? value : value._id;

function omit<T extends object>(value: T, keys: (keyof T)[]) {
  return Object.fromEntries(
    Object.entries(value).filter(([key]) => !keys.includes(key as keyof T)),
  );
}

const imageInput = (image: Image | null | undefined) => image ?? undefined;

/* Store settings */
parse("storeSettings", storeSettingsSchema, storeSettings);

/* Categories, brands, attributes */
for (const category of categories) {
  parse(`category ${category.slug}`, categoryInputSchema, {
    ...category,
    image: imageInput(category.image),
  });
}
for (const brand of brands) parse(`brand ${brand.slug}`, brandInputSchema, brand);
for (const variant of productVariants) {
  parse(`productVariant ${variant.slug}`, productVariantInputSchema, variant);
}
for (const weight of weights) parse(`weight ${weight.value}`, weightInputSchema, weight);

/* Products: the API response shape mapped back to the create body. */
for (const product of products) {
  const label = `product ${product.slug}`;
  const input = {
    ...product,
    categories: product.categories.map(idOf),
    brand: idOf(product.brand),
    variant: idOf(product.variant),
    weights: product.weights.map(idOf),
    sizes: product.sizes.map(idOf),
    colors: product.colors.map(idOf),
  };
  parse(label, productInputSchema, input);

  if (product.seller) {
    // A seller's product must also be a valid Seller Centre create body.
    parse(
      `${label} (seller create body)`,
      sellerProductInputSchema,
      omit(input, [
        "isFeatured",
        "isPublished",
        "status",
        "profitMargin",
        "seoTitle",
        "seoDescription",
        "enableRatingsManagement",
        "averageRating",
        "totalReviews",
        "ratingDistribution",
      ]),
    );
  }

  expect(
    `${label} finalPrice`,
    product.finalPrice === applyDiscount(product.price, product.discount),
  );
  for (const ref of product.categories) {
    expect(
      `${label} category`,
      categories.some((c) => c._id === idOf(ref)),
    );
  }
  if (product.brand)
    expect(
      `${label} brand`,
      brands.some((b) => b._id === idOf(product.brand)),
    );
  for (const ref of product.weights) {
    expect(
      `${label} weight`,
      weights.some((w) => w._id === idOf(ref)),
    );
  }
  expect(
    `${label} weights`,
    !product.hasWeights || product.useAllWeights || product.weights.length > 0,
    "pick weights or set useAllWeights",
  );

  // Ratings computed from reviews must match the approved reviews.
  if (!product.enableRatingsManagement) {
    const approved = reviews.filter(
      (review) => review.status === "approved" && review.product?._id === product._id,
    );
    const average = approved.length
      ? Math.round((approved.reduce((sum, r) => sum + r.rating, 0) / approved.length) * 10) / 10
      : 0;
    expect(`${label} totalReviews`, product.totalReviews === approved.length);
    expect(`${label} averageRating`, product.averageRating === average);
  }
}

/* Seller: the application body, and the payout details as the seller would save them. */
parse("seller (application)", sellerApplicationSchema, {
  ...seller,
  logo: seller.logo,
  banner: seller.banner,
  acceptTerms: true,
});
parse("seller (payout)", sellerProfileUpdateSchema, { payout: seller.payout ?? undefined });
expect(
  "seller effectiveCommissionRate",
  seller.effectiveCommissionRate === (seller.commissionRate ?? storeSettings.sellerCommissionRate),
);

/* Coupon */
parse("coupon", couponInputSchema, coupon);

/* Order: enums, the status flow, and every amount recomputed with the shared rule. */
parse("order status", orderStatusSchema, order.status);
parse("order payment status", paymentStatusSchema, order.payment.status);
parse("order payment method", paymentMethodSchema, order.payment.method);
expect(
  "order allowedNextStatuses",
  JSON.stringify(order.allowedNextStatuses) === JSON.stringify(nextOrderStatuses(order.status)),
);
const lines = order.items.map((line) => {
  const product = byId(products, line.product._id ?? "");
  const repriced = priceLine({
    price: product.price,
    discountPercent: product.discount,
    quantity: line.quantity,
  });
  expect(`order ${line.key} unitPrice`, repriced.unitPrice === line.unitPrice);
  expect(`order ${line.key} lineTotal`, repriced.lineTotal === line.lineTotal);
  return repriced;
});
const totals = computeTotals(lines, {
  couponDiscount: order.totals.couponDiscount,
  config: pricingConfig,
});
expect("order subtotal", totals.subtotal === order.totals.subtotal);
expect("order shipping", totals.shipping === order.totals.shipping);
expect(
  "order total",
  totals.total === order.totals.total,
  `${totals.total} ≠ ${order.totals.total}`,
);
expect(
  "order total adds up",
  roundToCents(
    order.totals.subtotal -
      order.totals.productDiscount -
      order.totals.couponDiscount +
      order.totals.shipping +
      order.totals.tax,
  ) === order.totals.total,
);

/* Reviews */
for (const review of reviews) {
  parse(`review ${review._id} status`, reviewStatusSchema, review.status);
  expect(`review ${review._id} rating`, review.rating >= 1 && review.rating <= 5);
}

/* Seller ledger and wallet */
for (const sale of sellerSales) {
  expect(`sale ${sale._id} net`, roundToCents(sale.gross - sale.commission) === sale.net);
}
expect(
  "wallet available",
  sellerWallet.available ===
    roundToCents(sellerSales.reduce((sum, sale) => sum + sale.net, 0)) - sellerWallet.inWithdrawal,
);

if (problems.length > 0) {
  console.error(`Sample data does not match the contracts (${problems.length} problems):`);
  for (const problem of problems) console.error(`  ✗ ${problem}`);
  process.exit(1);
}
console.info(`✓ Sample data matches @gofarm/contracts (${checks} checks).`);
