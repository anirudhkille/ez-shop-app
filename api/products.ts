import { apiClient } from "./client";
import { ApiResponse, Product, ProductFacets, Pagination } from "@/types/api";

export const getProductById = (slug: string, id: string) =>
  apiClient<ApiResponse<Product>>(`/product/${slug}/${id}`);

export const getFilteredProducts = (params: Record<string, string>) => {
  const query = new URLSearchParams(params).toString();
  return apiClient<ApiResponse<Product[]> & { pagination: Pagination }>(`/product/filter?${query}`);
};

export const getProductFacets = (params: Record<string, string>) => {
  const query = new URLSearchParams(params).toString();
  return apiClient<ApiResponse<ProductFacets>>(`/product/facets${query ? `?${query}` : ""}`);
};

export const getSearchProducts = (name: string, limit = 10) =>
  apiClient<ApiResponse<Product[]>>(
    `/product/search?name=${encodeURIComponent(name)}&limit=${limit}`
  );

export const getFeaturedProducts = () => apiClient<ApiResponse<Product[]>>("/product/featured");

export const getBestSellers = () => apiClient<ApiResponse<Product[]>>("/product/best-sellers");

export const getSimilarProducts = (id: string) =>
  apiClient<ApiResponse<Product[]>>(`/product/similar/${id}`);
