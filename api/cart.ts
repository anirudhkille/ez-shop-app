import { apiClient } from "./client";
import { ApiResponse, Cart } from "@/types/api";

export const getCart = (token: string) => apiClient<ApiResponse<Cart>>("/cart", { token });

export const addToCart = (
  token: string,
  data: { productId: string; variantId?: string; size?: string; quantity?: number }
) =>
  apiClient<ApiResponse<Cart>>("/cart", {
    method: "POST",
    token,
    body: JSON.stringify(data),
  });

export const updateCartQuantity = (token: string, cartItemId: string, quantity: number) =>
  apiClient<ApiResponse<Cart>>("/cart", {
    method: "PUT",
    token,
    body: JSON.stringify({ cartItemId, quantity }),
  });

export const removeFromCart = (token: string, cartItemId: string) =>
  apiClient<ApiResponse<Cart>>(`/cart/${cartItemId}`, {
    method: "DELETE",
    token,
  });

export const clearCart = (token: string) =>
  apiClient<ApiResponse>("/cart/clear", { method: "DELETE", token });

export const getCartItemCount = (token: string) =>
  apiClient<ApiResponse & { data: { count: number } }>("/cart/count", { token });
