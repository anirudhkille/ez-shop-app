import { apiClient } from "./client";
import { ApiResponse, Wishlist, WishlistDetails } from "@/types/api";

export const getWishlist = (token: string) =>
  apiClient<ApiResponse<Wishlist>>("/wishlist", { token });

export const getWishlistDetails = (token: string) =>
  apiClient<ApiResponse<WishlistDetails>>("/wishlist/details", { token });

export const toggleWishlist = (token: string, productId: string) =>
  apiClient<ApiResponse & { action: "added" | "removed"; data: Wishlist }>("/wishlist/toggle", {
    method: "POST",
    token,
    body: JSON.stringify({ productId }),
  });
