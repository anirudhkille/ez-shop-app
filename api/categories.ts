import { apiClient } from "./client";
import { ApiResponse, Category } from "@/types/api";

export const getCategories = () => apiClient<ApiResponse<Category[]>>("/category");
