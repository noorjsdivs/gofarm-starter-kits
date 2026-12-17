import {
  applyDiscount,
  type Brand,
  type Category,
  type Product,
  type ProductVariant,
  type StoreSettings,
  type Weight,
} from "@gofarm/contracts";
import { ids } from "./ids.js";

/*
 * Catalog sample: 3 categories, 2 brands, 3 product types, 2 weights and 3 products.
 * Records have the shape the API returns (`Persisted`: `_id`, `createdAt`, `updatedAt`).
 * `validate.ts` checks each one against its Zod input schema from @gofarm/contracts.
 */

const CREATED = "2026-12-01T09:00:00.000Z";
const UPDATED = "2026-12-12T11:00:00.000Z";

/** Images are hosted on ImageKit, the image CDN the full version uploads to. */
const IMG = "https://ik.imagekit.io/xjczrxbvw/gofarm";

/* ───────────────────────────── Store settings ───────────────────────────── */

export const storeSettings: StoreSettings = {
  _id: ids.settings,
  currency: "USD",
  currencySymbol: "$",
  freeShippingThreshold: 100,
  shippingFlatRate: 10,
  taxRate: 0,
  lowStockThreshold: 10,
  loyaltyPointsPerDollar: 1,
  loyaltyPointValue: 0,
  supportEmail: "support@gofarm.test",
  supportPhone: "+1 555 0100",
  sellerCommissionRate: 10,
  minWithdrawalAmount: 50,
  sellerRegistrationOpen: true,
  sellerAutoApproveProducts: false,
  confirmSensitiveActions: true,
  createdAt: CREATED,
  updatedAt: UPDATED,
};

/* ─────────────────────────────── Categories ─────────────────────────────── */

export const categories: Category[] = [
  {
    _id: ids.categories.vegetables,
    sanityId: "4eb43c2e-65e5-4675-929e-da1327928bb5",
    title: "Vegetables",
    slug: "vegetables",
    description: "Farm-fresh greens, roots and everyday vegetables.",
    image: {
      url: `${IMG}/categories/category-photo-vegetables_poUNO6mBV.webp`,
      alt: "Purple, orange and white cauliflower",
      width: 1024,
      height: 683,
    },
    parent: null,
    featured: true,
    isActive: true,
    sortOrder: 0,
    productCount: 1,
    createdAt: CREATED,
    updatedAt: UPDATED,
  },
  {
    _id: ids.categories.fruit,
    sanityId: "ac18b9f2-2d6d-4772-8f19-2f692d720f90",
    title: "Fruit",
    slug: "fruit",
    description: "Seasonal and exotic fruit, ripe and ready to eat.",
    image: {
      url: `${IMG}/categories/category-photo-fruit_EZ5PuggH8K.webp`,
      alt: "Halved grapefruits, oranges and pomegranates",
      width: 1024,
      height: 683,
    },
    parent: null,
    featured: true,
    isActive: true,
    sortOrder: 1,
    productCount: 1,
    createdAt: CREATED,
    updatedAt: UPDATED,
  },
  {
    _id: ids.categories.dryFood,
    sanityId: "d102f71d-8627-4b5d-b9dc-974aabbce36f",
    title: "Dry Food",
    slug: "dry-food",
    description: "Nuts, seeds, grains and pantry staples that keep for months.",
    image: {
      url: `${IMG}/categories/category-photo-dry-food_Jywy4103zd.webp`,
      alt: "Walnuts, hazelnuts, pecans and almonds",
      width: 1024,
      height: 860,
    },
    parent: null,
    featured: false,
    isActive: true,
    sortOrder: 2,
    productCount: 1,
    createdAt: CREATED,
    updatedAt: UPDATED,
  },
];

/* ───────────────────────────────── Brands ───────────────────────────────── */

export const brands: Brand[] = [
  {
    _id: ids.brands.greenValley,
    sanityId: null,
    title: "Green Valley",
    slug: "green-valley",
    description: "Green Valley Farm's own label for produce picked the morning it ships.",
    isActive: true,
    sortOrder: 0,
    productCount: 2,
    createdAt: CREATED,
    updatedAt: UPDATED,
  },
  {
    _id: ids.brands.gofarmSelect,
    sanityId: null,
    title: "GoFarm Select",
    slug: "gofarm-select",
    description: "The store's own pantry range.",
    isActive: true,
    sortOrder: 1,
    productCount: 1,
    createdAt: CREATED,
    updatedAt: UPDATED,
  },
];

/* ──────────────────── Product attributes (types and weights) ──────────────────── */

export const productVariants: ProductVariant[] = [
  {
    _id: ids.variants.fruits,
    sanityId: "aadb3357-9b86-4c45-b1c4-16c2a1f9aa52",
    title: "Fruits",
    slug: "fruits",
    isActive: true,
    sortOrder: 0,
    createdAt: CREATED,
    updatedAt: UPDATED,
  },
  {
    _id: ids.variants.vegetables,
    sanityId: "16219484-fcde-400e-9fe5-c3fd4b8c9f8e",
    title: "Vegetables",
    slug: "vegetables",
    isActive: true,
    sortOrder: 1,
    createdAt: CREATED,
    updatedAt: UPDATED,
  },
  {
    _id: ids.variants.delicacies,
    sanityId: "dc4a9fb2-6d71-4bd1-addb-999c827d552b",
    title: "Delicacies and nuts",
    slug: "delicacies-and-nuts",
    isActive: true,
    sortOrder: 2,
    createdAt: CREATED,
    updatedAt: UPDATED,
  },
];

/** `numericValue` is always in grams, so weights sort and price correctly. */
export const weights: Weight[] = [
  {
    _id: ids.weights.halfKg,
    sanityId: "f6dc5a1a-1cde-4f34-a8a3-37eb9caf62b4",
    name: "1/2 Kg",
    value: "500g",
    unit: "g",
    numericValue: 500,
    isActive: true,
    sortOrder: 1,
    createdAt: CREATED,
    updatedAt: UPDATED,
  },
  {
    _id: ids.weights.oneKg,
    sanityId: "75a63fca-1e07-41ce-878b-fcfb9505e231",
    name: "1kg",
    value: "1kg",
    unit: "kg",
    numericValue: 1000,
    isActive: true,
    sortOrder: 2,
    createdAt: CREATED,
    updatedAt: UPDATED,
  },
];

/* ──────────────────────────────── Products ──────────────────────────────── */

const ref = {
  category: (id: string) => {
    const { _id, title, slug, image, sanityId } = byId(categories, id);
    return { _id, title, slug, image, sanityId };
  },
  brand: (id: string) => {
    const { _id, title, slug, image, sanityId } = byId(brands, id);
    return { _id, title, slug, image, sanityId };
  },
  variant: (id: string) => {
    const { _id, title, slug, sanityId } = byId(productVariants, id);
    return { _id, title, slug, sanityId };
  },
};

/** "Sold by …" on a marketplace seller's product. */
const greenValleyFarm = {
  _id: ids.seller,
  storeName: "Green Valley Farm",
  slug: "green-valley-farm",
  logo: {
    url: `${IMG}/sellers/green-valley-farm-logo_dGkZXeACj.svg`,
    alt: "Green Valley Farm logo",
    width: 256,
    height: 256,
  },
};

export const products: Product[] = [
  {
    _id: ids.products.tomatoes,
    sanityId: "product-6b1c35be7a96f629335ef9a2",
    name: "Golden Heirloom Tomatoes",
    slug: "golden-heirloom-tomatoes",
    description:
      "Sweet, low-acid golden heirloom tomatoes ripened on the vine. Great sliced raw, roasted or in a bright yellow passata.",
    images: [
      {
        url: `${IMG}/products/golden-heirloom-tomatoes-1_kO8i275W53.png`,
        alt: "Golden heirloom tomatoes on the vine",
        width: 1143,
        height: 805,
      },
    ],
    // Price per base unit (baseWeight grams), before the discount.
    price: 7.5,
    discount: 10,
    finalPrice: applyDiscount(7.5, 10),
    baseWeight: 1000,
    stock: 60,
    sku: "GVF-TOM-1KG",
    status: "new",
    categories: [ref.category(ids.categories.vegetables)],
    brand: ref.brand(ids.brands.greenValley),
    variant: ref.variant(ids.variants.vegetables),
    isFeatured: true,
    isPublished: true,
    // Sold by weight; `useAllWeights` offers every active weight in the store.
    hasWeights: true,
    useAllWeights: true,
    weights: [],
    hasVariants: false,
    useAllSizes: true,
    sizes: [],
    useAllColors: true,
    colors: [],
    // Computed from approved reviews (see orders.ts).
    enableRatingsManagement: false,
    averageRating: 5,
    totalReviews: 1,
    ratingDistribution: { fiveStars: 1, fourStars: 0, threeStars: 0, twoStars: 0, oneStar: 0 },
    tags: ["organic", "heirloom", "tomato"],
    seoTitle: "Golden Heirloom Tomatoes | GoFarm",
    seoDescription: "Vine-ripened golden heirloom tomatoes from Green Valley Farm.",
    seller: greenValleyFarm,
    approvalStatus: "approved",
    createdAt: "2026-12-11T17:41:18.472Z",
    updatedAt: UPDATED,
  },
  {
    _id: ids.products.strawberries,
    sanityId: "product-6b1c35c67a96f629335ef9a4",
    name: "Sweet Farm Strawberries",
    slug: "sweet-farm-strawberries",
    description: "Juicy, deep-red strawberries grown in raised beds and picked fully ripe.",
    images: [
      {
        url: `${IMG}/products/sweet-farm-strawberries-1_4znKXVx98r.png`,
        alt: "A pile of ripe red strawberries",
        width: 1099,
        height: 810,
      },
    ],
    price: 12,
    discount: 15,
    finalPrice: applyDiscount(12, 15),
    baseWeight: 500,
    stock: 35,
    sku: "GVF-STR-500G",
    status: "sale",
    categories: [ref.category(ids.categories.fruit)],
    brand: ref.brand(ids.brands.greenValley),
    variant: ref.variant(ids.variants.fruits),
    isFeatured: true,
    isPublished: true,
    // Sold by weight, limited to the weights listed: 500 g (1 base unit) and 1 kg (2).
    hasWeights: true,
    useAllWeights: false,
    weights: [byId(weights, ids.weights.halfKg), byId(weights, ids.weights.oneKg)],
    hasVariants: false,
    useAllSizes: true,
    sizes: [],
    useAllColors: true,
    colors: [],
    enableRatingsManagement: false,
    // Computed from approved reviews: its only review is still pending.
    averageRating: 0,
    totalReviews: 0,
    ratingDistribution: { fiveStars: 0, fourStars: 0, threeStars: 0, twoStars: 0, oneStar: 0 },
    tags: ["berries", "fruit", "seasonal"],
    seller: greenValleyFarm,
    approvalStatus: "approved",
    createdAt: "2026-12-11T17:41:26.525Z",
    updatedAt: UPDATED,
  },
  {
    _id: ids.products.honey,
    sanityId: "product-6b1c35c97a96f629335ef9a5",
    name: "Raw Wildflower Honey 500 g",
    slug: "raw-wildflower-honey-500-g",
    description:
      "Unfiltered raw wildflower honey, cold-extracted to keep its pollen and aroma. Sold by the 500 g jar.",
    images: [
      {
        url: `${IMG}/products/raw-wildflower-honey-500-g-1_D6PRbspoK.png`,
        alt: "Honey dripping from a dipper into a glass jar",
        width: 699,
        height: 1139,
      },
    ],
    price: 14,
    discount: 5,
    finalPrice: applyDiscount(14, 5),
    stock: 8,
    sku: "GFS-HNY-500G",
    status: "hot",
    categories: [ref.category(ids.categories.dryFood)],
    brand: ref.brand(ids.brands.gofarmSelect),
    variant: ref.variant(ids.variants.delicacies),
    isFeatured: false,
    isPublished: true,
    profitMargin: 30,
    // Sold by the jar: no weight options.
    hasWeights: false,
    useAllWeights: true,
    weights: [],
    hasVariants: false,
    useAllSizes: true,
    sizes: [],
    useAllColors: true,
    colors: [],
    // Ratings entered by staff instead of computed from reviews.
    enableRatingsManagement: true,
    averageRating: 4.7,
    totalReviews: 40,
    ratingDistribution: { fiveStars: 25, fourStars: 10, threeStars: 5, twoStars: 0, oneStar: 0 },
    tags: ["honey", "raw", "pantry"],
    // GoFarm's own product: no seller, always approved.
    seller: null,
    approvalStatus: "approved",
    createdAt: "2026-12-11T17:41:29.438Z",
    updatedAt: UPDATED,
  },
];

/* ──────────────────────────────── Helpers ──────────────────────────────── */

export function byId<T extends { _id: string }>(list: readonly T[], id: string): T {
  const found = list.find((item) => item._id === id);
  if (!found) throw new Error(`Sample data: no record with _id ${id}`);
  return found;
}

export function productBySlug(slug: string): Product | undefined {
  return products.find((product) => product.slug === slug);
}

/** Every image in the sample is a CC0 (public domain) photo from rawpixel. */
export const imageCredits = [
  {
    subject: "Golden Heirloom Tomatoes (background removed)",
    source: "https://www.rawpixel.com/image/6029055/photo-image-background-public-domain-food",
  },
  {
    subject: "Sweet Farm Strawberries (background removed)",
    source: "https://www.rawpixel.com/image/6017767/photo-image-background-public-domain-plant",
  },
  {
    subject: "Raw Wildflower Honey (background removed)",
    source: "https://www.rawpixel.com/image/5923869/photo-image-aesthetic-public-domain-sunflower",
  },
  {
    subject: "Vegetables category",
    source: "https://www.rawpixel.com/image/8731868/photo-image-plant-public-domain-purple",
  },
  {
    subject: "Fruit category",
    source: "https://www.rawpixel.com/image/5970102/fresh-fruits",
  },
  {
    subject: "Dry Food category",
    source: "https://www.rawpixel.com/image/6020508/almond-seeds-free-public-domain-cc0-photo",
  },
] as const;
