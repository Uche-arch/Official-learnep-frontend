import { AxiosError } from "axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { showToast } from "@/lib/managers/toastManager";
import { QUERY_KEYS } from "@/features/users/hooks/useUsers";
import { useUserStore } from "@/features/users/stores/userStore";
import { User, ChangeEmailPayload, UpdatePasswordPayload } from "@/features/users/lib/types/userTypes";
import { changeEmailService, updatePasswordService } from "@/features/settings/profile/services/userSettingsServices";

/** Query to change user email */
export const useChangeEmail = (userId?: string) => {
  const queryClient = useQueryClient();
  const updateUser = useUserStore((state) => state.updateUser);
  
  return useMutation<
    User,
    unknown,
    ChangeEmailPayload,
    { previousUsers?: User[] }
  >({
    mutationFn: async (payload: ChangeEmailPayload) => {
      if (!userId) throw new Error("User ID missing");
      const response = await changeEmailService(userId, payload);
      return response.data;
    },
    onMutate: async (payload) => {
      if (!userId) return;
      
      await queryClient.cancelQueries({ queryKey: QUERY_KEYS.users() });
      const previousUsers = queryClient.getQueryData<User[]>(QUERY_KEYS.users());
      
      queryClient.setQueryData<User[]>(QUERY_KEYS.users(), (old = []) =>
        old.map((user) => (user.id === userId ? { ...user, email: payload.newEmail } : user))
      );
      
      updateUser(userId, { email: payload.newEmail });
      
      return { previousUsers };
    },
    onError: (_, __, context) => {
      if (context?.previousUsers) {
        queryClient.setQueryData(QUERY_KEYS.users(), context.previousUsers);
      }
    },
    onSuccess: (updatedUser) => {
      queryClient.setQueryData<User[]>(QUERY_KEYS.users(), (old = []) =>
        old.map((user) => (user.id === updatedUser.id ? updatedUser : user))
      );
      updateUser(updatedUser.id, updatedUser);
    },
  });
};

/** Query to change user password */
export const useUpdatePassword = (userId?: string) => {
  return useMutation({
    mutationFn: async (payload: UpdatePasswordPayload) => {
      if (!userId) throw new Error("User ID missing");
      
      const res = await updatePasswordService(userId, payload);
      return res.data;
    },
    onError: (error: unknown) => {
      if (error instanceof AxiosError) {
        const data = error.response?.data;
        
        if (data?.detail && typeof data.detail === "object") {
          const oldPasswordError = Array.isArray(data.detail.oldPassword)
            ? data.detail.oldPassword[0]
            : null;
          const newPasswordError = Array.isArray(data.detail.newPassword)
            ? data.detail.newPassword[0]
            : null;
          
          if (oldPasswordError) {
            showToast(
              `Current Password: ${oldPasswordError}`,
              { type: "error", autoClose: 3000 }
            );
          } else if (newPasswordError) {
            showToast(
              `New Password: ${newPasswordError}`,
              { type: "error", autoClose: 3000 }
            );
          } else {
            showToast(
              data.message ?? "Password update failed.",
              { type: "error", autoClose: 3000 }
            );
          }
        } else {
          showToast(
            data?.message ?? "Password update failed.",
            { type: "error", autoClose: 3000 }
          );
        }
      } else {
        showToast(
          "An unexpected error occurred while updating the password.",
          { type: "error", autoClose: 3000 }
        );
      }
    },
  });
};
