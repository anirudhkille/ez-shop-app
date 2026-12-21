/**
 * Every cache key lives here so invalidation can never drift from the key a
 * hook actually queried. Prefix keys intentionally match their whole subtree:
 * invalidating `cart()` also covers `cartCount()`.
 */
export const queryKeys = {
  cart: () => ["cart"] as const,
  cartCount: () => ["cart", "count"] as const,
  wishlist: () => ["wishlist"] as const,
  wishlistDetails: () => ["wishlist", "details"] as const,
  addresses: () => ["addresses"] as const,
  categories: () => ["categories"] as const,
  profile: () => ["profile"] as const,
  orders: (page: number) => ["orders", page] as const,
  order: (id: string) => ["order", id] as const,
  reviews: (productId: string, page: number) => ["reviews", productId, page] as const,
  products: {
    featured: () => ["products", "featured"] as const,
    bestSellers: () => ["products", "best-sellers"] as const,
    filtered: (params: Record<string, string>) => ["products", "filtered", params] as const,
    facets: (params: Record<string, string>) => ["products", "facets", params] as const,
    search: (name: string) => ["products", "search", name] as const,
    similar: (id: string) => ["products", "similar", id] as const,
    byId: (id: string) => ["product", id] as const,
  },
};
