import { apiClient } from "./client";
import { ApiResponse } from "@/types/api";

export const subscribeNewsletter = (email: string) =>
  apiClient<ApiResponse>("/newsletter", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
