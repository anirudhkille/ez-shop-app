import { apiClient } from "./client";
import { ApiResponse, Review, Pagination } from "@/types/api";

export const getReviewsByProduct = (productId: string, page = 1, limit = 10) =>
  apiClient<ApiResponse<Review[]> & { pagination: Pagination }>(
    `/review/${productId}?page=${page}&limit=${limit}`
  );
