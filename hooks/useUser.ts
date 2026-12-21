import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  postLogin,
  postSignup,
  verifySignupOTP,
  forgotPassword,
  resetPassword,
  getProfile,
  updateProfile,
  updatePassword,
  logoutUser,
} from "@/api/user";
import { useAuthStore } from "@/store/auth";
import { queryKeys } from "@/lib/queryKeys";

export const useLoginMutation = () => {
  const setSession = useAuthStore((s) => s.setSession);

  return useMutation({
    mutationFn: postLogin,
    onSuccess: (res) => {
      // The token arrives on the payload object, not the response envelope.
      const payload = res.data;

      if (payload?.token) {
        setSession({
          token: payload.token,
          refreshToken: payload.refreshToken,
          user: payload,
        });
      }
    },
  });
};

export const useSignupMutation = () => {
  return useMutation({
    mutationFn: postSignup,
  });
};

export const useVerifySignupOTPMutation = () => {
  const setSession = useAuthStore((s) => s.setSession);

  return useMutation({
    mutationFn: ({ email, otp }: { email: string; otp: string }) => verifySignupOTP(email, otp),
    onSuccess: (res) => {
      const payload = res.data;

      if (payload?.token) {
        setSession({
          token: payload.token,
          refreshToken: payload.refreshToken ?? undefined,
          user: payload,
        });
      }
    },
  });
};

export const useForgotPasswordMutation = () =>
  useMutation({
    mutationFn: forgotPassword,
  });

export const useResetPasswordMutation = () =>
  useMutation({
    mutationFn: ({
      email,
      otp,
      newPassword,
    }: {
      email: string;
      otp: string;
      newPassword: string;
    }) => resetPassword(email, otp, newPassword),
  });

export const useProfileQuery = () => {
  const token = useAuthStore((s) => s.token);
  return useQuery({
    queryKey: queryKeys.profile(),
    queryFn: () => getProfile(token),
    enabled: !!token,
  });
};

export const useUpdateProfileMutation = () => {
  const token = useAuthStore((s) => s.token);
  const setUser = useAuthStore((s) => s.setUser);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { name?: string; phone?: string }) => updateProfile(token, data),
    onSuccess: (data) => {
      if (data.data) setUser(data.data);
      queryClient.invalidateQueries({ queryKey: queryKeys.profile() });
    },
  });
};

export const useUpdatePasswordMutation = () => {
  const token = useAuthStore((s) => s.token);
  return useMutation({
    mutationFn: ({
      currentPassword,
      newPassword,
    }: {
      currentPassword: string;
      newPassword: string;
    }) => updatePassword(token, currentPassword, newPassword),
  });
};

export const useLogoutMutation = () => {
  const token = useAuthStore((s) => s.token);
  const refreshToken = useAuthStore((s) => s.refreshToken);
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => logoutUser(token, refreshToken),
    // Local sign-out must happen even when the revoke call fails.
    onSettled: () => {
      clearAuth();
      queryClient.clear();
    },
  });
};
