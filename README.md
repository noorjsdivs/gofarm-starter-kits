<div align="center">

<a href="https://preview.gofarm.reactbd.com">
  <img src=".github/assets/cover.jpg" alt="GoFarm: organic grocery marketplace with a storefront, admin dashboard, Seller Centre, REST API and iOS/Android app" width="100%" />
</a>

# GoFarm starter kit

**A lean, ready-to-run starter for GoFarm, the full-stack organic grocery marketplace.**
The real monorepo layout and tooling, with a small sample data layer: three products, each with its full data structure.

[**Preview & docs**](https://preview.gofarm.reactbd.com) ·
[**Buy the full source code**](https://buymeacoffee.com/reactbd/e/484104) ·
[Live demo](https://gofarm.reactbd.com)

![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs)
![React 19](https://img.shields.io/badge/React-19-149eca?logo=react)
![Express 5](https://img.shields.io/badge/Express-5-000000?logo=express)
![Expo SDK 58](https://img.shields.io/badge/Expo-SDK_58-000020?logo=expo)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178c6?logo=typescript&logoColor=white)
![Zod](https://img.shields.io/badge/Zod-4-3e67b1?logo=zod)
![Turborepo](https://img.shields.io/badge/Turborepo-pnpm-ef4444?logo=turborepo)

</div>

---

## About

GoFarm is an organic grocery marketplace: a customer storefront, an admin dashboard, a Seller Centre for marketplace shops, a REST API and an iOS/Android app, all in one TypeScript monorepo with shared Zod contracts.

This starter kit gives you that monorepo's structure and setup with the heavy parts left out. It runs out of the box with no database or API keys: every app reads the same small sample data layer, and that data is checked against GoFarm's real contracts on every build. Use it to explore the architecture and data shapes, or as the base for your own store.

It is a starting point, not the product. Sign-in, cart, checkout, payments and the complete admin and Seller Centre screens are in the full version.

- **Preview and documentation:** <https://preview.gofarm.reactbd.com>
- **Author:** [ReactBD](https://reactbd.com)
- **Topics:** e-commerce · marketplace · grocery · multi-vendor · Next.js · Express · Expo · React Native · Turborepo · Zod · TypeScript

## Get the full version

<img src=".github/assets/whats-inside.jpg" alt="What's inside the full GoFarm source: storefront, admin dashboard, Seller Centre, REST API, mobile app, static demos and docs" width="100%" />

| | |
| --- | --- |
| 🛒 **Buy the full source code** | <https://buymeacoffee.com/reactbd/e/484104> |
| 🌐 **Preview and docs** | <https://preview.gofarm.reactbd.com> |
| Storefront demo | <https://gofarm.reactbd.com> |
| Admin demo | <https://admin.gofarm.reactbd.com> |
| Seller Centre demo | <https://seller.gofarm.reactbd.com> |
| Documentation | <https://preview.gofarm.reactbd.com/docs/introduction> |
| License terms | <https://reactbd.com/license> |
| Support | <https://buymeacoffee.com/reactbd> |

The full version includes a Next.js 16 storefront with Sanity CMS, an Express 5 + MongoDB API with Firebase Auth, Stripe, SSLCommerz and cash on delivery, an admin dashboard, a Seller Centre with sales ledger, wallet and payouts, an Expo app for iOS and Android, static demo apps and full documentation.

## What's included

```
gofarm-starter-kits/
├─ apps/
│  ├─ web/       Storefront: product grid and product page       Next.js 16   :3000
│  ├─ admin/     Admin overview: KPIs, products, the sample order Next.js 16   :3001
│  ├─ seller/    Seller Centre: wallet and sales ledger           Next.js 16   :3002
│  ├─ api/       Read-only REST API over the sample data          Express 5    :8000
│  └─ mobile/    Customer app: product list and product screen    Expo SDK 58
├─ packages/
│  ├─ contracts/          Zod schemas and types shared by every app (the real GoFarm contracts)
│  ├─ sample-data/        The sample data layer, validated against the contracts
│  ├─ ui/                 Theme, cards, tables, KPI tiles, dashboard shell, purchase banner
│  └─ typescript-config/  Shared tsconfig presets
├─ .env.example   Turborepo · pnpm · Biome · lefthook · commitlint
```

Each app has a "Get the full source code" banner or card and a footer with the purchase, demo and docs links. They all read the links from `packages/sample-data/src/site.ts`.

## Setup

You need Node.js 22.18 or newer and pnpm 10.

```bash
git clone https://github.com/noorjsdivs/gofarm-starter-kits.git
cd gofarm-starter-kits
pnpm install
pnpm dev
```

`pnpm dev` builds the shared packages, then starts the storefront, admin, Seller Centre and API:

| App | URL |
| --- | --- |
| Storefront | <http://localhost:3000> |
| Admin | <http://localhost:3001> |
| Seller Centre | <http://localhost:3002> |
| API | <http://localhost:8000> |

The mobile app runs on its own: `pnpm dev:mobile`, then open it in Expo Go or a simulator.

A `.env` file is optional. To change ports or the purchase link, copy the example and edit it:

```bash
cp .env.example .env
```

### Scripts

| Command | What it does |
| --- | --- |
| `pnpm dev` | All web apps and the API (`dev:web`, `dev:admin`, `dev:seller`, `dev:api`, `dev:mobile` for one) |
| `pnpm build` | Builds every package and app |
| `pnpm validate:data` | Checks the sample data against the contracts |
| `pnpm typecheck` | TypeScript in every package |
| `pnpm lint` / `pnpm lint:fix` | Biome |
| `pnpm run ci` | Build, typecheck and lint, as CI runs them |

Git hooks (lefthook) format staged files, refuse `.env` files and check commit messages against Conventional Commits.

## The sample data

All of it lives in `packages/sample-data/src`. It is small on purpose: enough records to show every shape and how they reference each other.

| Record | File | Contract it follows |
| --- | --- | --- |
| 3 products | `catalog.ts` | `productInputSchema`, `Product` |
| 3 categories | `catalog.ts` | `categoryInputSchema`, `Category` |
| 2 brands | `catalog.ts` | `brandInputSchema`, `Brand` |
| 3 product types, 2 weights | `catalog.ts` | `productVariantInputSchema`, `weightInputSchema` |
| Store settings | `catalog.ts` | `storeSettingsSchema` |
| 1 seller shop | `seller.ts` | `sellerApplicationSchema`, `Seller` |
| 1 coupon | `orders.ts` | `couponInputSchema`, `Coupon` |
| 1 order | `orders.ts` | `OrderDetail` |
| 2 reviews | `orders.ts` | `ReviewItem` |
| Seller sales and wallet | `orders.ts` | `SellerSale`, `SellerWallet` |

### How a product is shaped

```ts
{
  _id: "6b1c35be7a96f629335ef9a2",          // MongoDB ObjectId
  sanityId: "product-6b1c…",                // the storefront's Sanity document
  name: "Golden Heirloom Tomatoes",
  slug: "golden-heirloom-tomatoes",
  images: [{ url, alt, width, height }],    // hosted on ImageKit
  price: 7.5,                               // per base unit, before discount
  discount: 10,                             // percent
  finalPrice: 6.75,                         // price × (1 − discount / 100)
  baseWeight: 1000,                         // grams the price refers to
  stock: 60,
  status: "new",                            // "new" | "hot" | "sale" | null
  categories: [{ _id, title, slug, image }],// populated references
  brand: { _id, title, slug },
  variant: { _id, title, slug },            // product type (Vegetables, Fruits…)
  hasWeights: true, useAllWeights: true, weights: [],
  averageRating: 5, totalReviews: 1, ratingDistribution: { … },
  seller: { _id, storeName, slug, logo },   // null for the store's own products
  approvalStatus: "approved",
  createdAt, updatedAt,
}
```

The three products show the main variations:

- **Golden Heirloom Tomatoes**: a marketplace seller's product, sold by weight from every store weight.
- **Sweet Farm Strawberries**: a seller's product limited to two weights (500 g and 1 kg). Its only review is still pending, so its rating is 0.
- **Raw Wildflower Honey**: the store's own product (`seller: null`), sold by the jar, with ratings entered by staff.

### How the records connect

- Products reference categories, brands, product types and weights by `_id`; API responses populate them.
- The order holds a price snapshot per line. It was priced with `priceLine` and `computeTotals` from the contracts and uses the `WELCOME10` coupon: subtotal $53.00, product discounts −$5.80, coupon −$4.72, shipping $10.00, total **$52.48**.
- Each line sold by the seller becomes a sale in their ledger: `net = gross − gross × commission rate`. The order is delivered and paid, so the seller's wallet shows those sales as available.
- Reviews count towards a product's rating only once approved.

### Validation

`pnpm validate:data` (and every build of `@gofarm/sample-data`) parses each record with its Zod schema, maps products back to the admin and Seller Centre create bodies, re-prices the order, and checks the ledger, wallet and ratings. Change a value that breaks a rule and the build fails with the field that is wrong:

```
✗ product sweet-farm-strawberries: discount — Too big: expected number to be <=100
```

Contact details in the sample use the reserved `.test` domain and placeholder numbers.

## The API

`apps/api` serves the sample data in GoFarm's response envelope (`{ success, data, meta? }`) and validates query strings with the same schemas as the full API.

```bash
curl localhost:8000/products?category=fruit
curl localhost:8000/products/golden-heirloom-tomatoes
curl localhost:8000/orders/order-sample-0001
```

`GET /` lists every route.

## Image credits

Every image in the sample is a CC0 (public domain) photo from [rawpixel](https://www.rawpixel.com), hosted on ImageKit. Attribution is not required; the sources are:

- Golden heirloom tomatoes: <https://www.rawpixel.com/image/6029055/photo-image-background-public-domain-food>
- Strawberries: <https://www.rawpixel.com/image/6017767/photo-image-background-public-domain-plant>
- Honey: <https://www.rawpixel.com/image/5923869/photo-image-aesthetic-public-domain-sunflower>
- Vegetables category: <https://www.rawpixel.com/image/8731868/photo-image-plant-public-domain-purple>
- Fruit category: <https://www.rawpixel.com/image/5970102/fresh-fruits>
- Dry food category: <https://www.rawpixel.com/image/6020508/almond-seeds-free-public-domain-cc0-photo>

---

<div align="center">

Made by [ReactBD](https://reactbd.com) · [Preview & docs](https://preview.gofarm.reactbd.com) · [**Get the full GoFarm source code →**](https://buymeacoffee.com/reactbd/e/484104)

</div>
