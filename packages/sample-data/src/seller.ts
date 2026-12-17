import type { PublicSeller, Seller } from "@gofarm/contracts";
import { storeSettings } from "./catalog.js";
import { ids } from "./ids.js";

/*
 * One approved marketplace seller. In the full version a signed-in customer applies
 * from the storefront, an admin approves the shop, and the seller runs it from the
 * Seller Centre. All contact details here are placeholders on the reserved `.test` domain.
 */
export const seller: Seller = {
  _id: ids.seller,
  firebaseUid: "demo-seller-uid",
  storeName: "Green Valley Farm",
  slug: "green-valley-farm",
  description:
    "Family-run organic farm. We grow heirloom vegetables, berries and mangoes without synthetic pesticides, and harvest the morning your order ships.",
  businessType: "farm",
  contactEmail: "seller@gofarm.test",
  contactPhone: "+1 555 0142",
  address: {
    street: "12 Orchard Lane",
    city: "Springfield",
    state: "Valley County",
    postalCode: "00000",
    country: "Example Country",
  },
  logo: {
    url: "https://ik.imagekit.io/xjczrxbvw/gofarm/sellers/green-valley-farm-logo_dGkZXeACj.svg",
    alt: "Green Valley Farm logo",
    width: 256,
    height: 256,
  },
  banner: {
    url: "https://ik.imagekit.io/xjczrxbvw/gofarm/categories/category-photo-vegetables_poUNO6mBV.webp",
    alt: "Fresh vegetables",
    width: 1024,
    height: 683,
  },
  status: "approved",
  // `null` uses the store default (storeSettings.sellerCommissionRate).
  commissionRate: null,
  effectiveCommissionRate: storeSettings.sellerCommissionRate,
  isFeatured: true,
  payout: {
    method: "bank_transfer",
    accountName: "Green Valley Farm",
    accountNumber: "0000000000",
    bankName: "Example Bank",
    branch: "Main",
  },
  appliedAt: "2026-12-01T08:00:00.000Z",
  approvedAt: "2026-12-01T10:30:00.000Z",
  approvedBy: "admin@gofarm.test",
  createdAt: "2026-12-01T08:00:00.000Z",
  updatedAt: "2026-12-12T11:00:00.000Z",
};

/** What shoppers see on a product ("Sold by …") and on the shop page. */
export const publicSeller: PublicSeller = {
  _id: seller._id,
  storeName: seller.storeName,
  slug: seller.slug,
  logo: seller.logo,
};
