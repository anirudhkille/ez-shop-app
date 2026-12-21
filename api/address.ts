import { apiClient } from "./client";
import { ApiResponse, Address } from "@/types/api";

export const getAddresses = (token: string) =>
  apiClient<ApiResponse<Address[]>>("/address", { token });

export const createAddress = (token: string, data: Partial<Address>) =>
  apiClient<ApiResponse<Address>>("/address", {
    method: "POST",
    token,
    body: JSON.stringify(data),
  });

export const updateAddress = (token: string, id: string, data: Partial<Address>) =>
  apiClient<ApiResponse<Address>>(`/address/${id}`, {
    method: "PATCH",
    token,
    body: JSON.stringify(data),
  });

export const deleteAddress = (token: string, id: string) =>
  apiClient<ApiResponse<Address>>(`/address/${id}`, {
    method: "DELETE",
    token,
  });
