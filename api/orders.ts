import { apiClient } from "./client";
import { ApiResponse, Order, Pagination } from "@/types/api";

export const placeCODOrder = (token: string, data: { addressId: string; deliveryMethod: string }) =>
  apiClient<ApiResponse & { orderId: string; redirectUrl: string }>("/order/cod", {
    method: "POST",
    token,
    body: JSON.stringify(data),
  });

export const getMyOrders = (token: string, page = 1, limit = 10) =>
  apiClient<ApiResponse<Order[]> & { pagintion: Pagination }>(
    `/order/my-orders?page=${page}&limit=${limit}`,
    { token }
  );

export const getOrderById = (token: string, id: string) =>
  apiClient<ApiResponse<Order>>(`/order/order-id/${id}`, { token });
