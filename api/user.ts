import { apiClient } from "./client";
import { ApiResponse, User, LoginPayload, SignUpPayload } from "@/types/api";

export const postSignup = (formData: SignUpPayload) =>
  apiClient<ApiResponse>("/user/signup", {
    method: "POST",
    body: JSON.stringify({
      name: formData.name,
      email: formData.email,
      password: formData.password,
    }),
  });

export const verifySignupOTP = (email: string, otp: string) =>
  apiClient<ApiResponse<User & { token: string; refreshToken?: string }>>(
    "/user/verify-signup-otp",
    {
      method: "POST",
      body: JSON.stringify({ email, otp, client: "app" }),
    }
  );

export const postLogin = (formData: LoginPayload) =>
  apiClient<ApiResponse<User & { token: string; refreshToken?: string }>>("/user/login", {
    method: "POST",
    body: JSON.stringify({ ...formData, client: "app" }),
  });

export const postGoogleMobile = (idToken: string) =>
  apiClient<
    ApiResponse<{
      accessToken: string;
      refreshToken: string;
      user: User;
    }>
  >("/user/google/mobile", {
    method: "POST",
    body: JSON.stringify({ idToken }),
  });

export const forgotPassword = (email: string) =>
  apiClient<ApiResponse>("/user/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });

export const resetPassword = (email: string, otp: string, newPassword: string) =>
  apiClient<ApiResponse>("/user/reset-password", {
    method: "PUT",
    body: JSON.stringify({ email, otp, newPassword }),
  });

export const getProfile = (token: string) =>
  apiClient<ApiResponse & { data: User }>("/user/profile", {
    token,
  });

export const updateProfile = (token: string, data: { name?: string; phone?: string }) =>
  apiClient<ApiResponse & { data: User }>("/user", {
    method: "PATCH",
    token,
    body: JSON.stringify(data),
  });

export const updatePassword = (token: string, currentPassword: string, newPassword: string) =>
  apiClient<ApiResponse>("/user/password", {
    method: "PUT",
    token,
    body: JSON.stringify({ currentPassword, newPassword }),
  });

export const logoutUser = (token: string, refreshToken: string) =>
  apiClient<ApiResponse>("/user/logout", {
    method: "POST",
    token,
    body: JSON.stringify({ client: "app", refreshToken }),
  });
