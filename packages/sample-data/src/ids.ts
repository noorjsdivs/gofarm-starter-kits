/**
 * MongoDB ObjectIds (24 hex characters) used across the sample records, so
 * references between products, categories, the seller and the order line up.
 */
export const ids = {
  settings: "6b1afba2822185adf9284aaa",

  categories: {
    vegetables: "6b1af872822185adf92849f0",
    fruit: "6b1af877822185adf92849f6",
    dryFood: "6b1af87a822185adf92849fa",
  },
  brands: {
    greenValley: "6b1e00a1c0ffee0000000001",
    gofarmSelect: "6b1e00a1c0ffee0000000002",
  },
  /** "Product variants" are product types/groups (Vegetables, Fruits…). */
  variants: {
    fruits: "6b1af86e822185adf92849dd",
    vegetables: "6b1af86e822185adf92849db",
    delicacies: "6b1af86e822185adf92849df",
  },
  weights: {
    halfKg: "6b1af86e822185adf92849e6",
    oneKg: "6b1af86e822185adf92849e3",
  },
  products: {
    tomatoes: "6b1c35be7a96f629335ef9a2",
    strawberries: "6b1c35c67a96f629335ef9a4",
    honey: "6b1c35c97a96f629335ef9a5",
  },
  seller: "6b1c35ba7a96f629335ef9a1",
  coupon: "6b1e00a1c0ffee0000000010",
  sales: {
    tomatoes: "6b1e00a1c0ffee0000000020",
    strawberries: "6b1e00a1c0ffee0000000021",
  },
} as const;
