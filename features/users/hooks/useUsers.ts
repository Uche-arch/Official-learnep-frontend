import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { DefaultError } from "@tanstack/query-core";
import {
  changeEmailService,
  createUserService,
  deleteUserService,
  getAllUsersService,
  getCurrentUserService,
  getUserCoursesServices,
  getUserGroupsService,
  getUserService,
  updatePasswordService,
  updateUserService,
  uploadCSVService
} from "@/features/users/services/userServices";
import {
  ChangeEmailPayload,
  CurrentUser,
  CurrentUserApiResponse,
  UpdatePasswordPayload,
  UploadCSVContext,
  UploadCSVResponse,
  User,
  UserApiResponse,
  UserCourseApiResponse,
  UserData,
  UserGroupApiResponse
} from "@/features/users/lib/types/userTypes";
import {useUserStore} from "@/features/users/stores/userStore";
import {AxiosError} from "axios";
import {toast} from "react-toastify";
import {useEffect} from "react";
import {useAuthStore} from "@/features/auth/stores/authStore";

/**
 * Query key centralization
 * Use these helpers to reference query keys across the app.
 */
export const QUERY_KEYS = {
  auth: ["authData"] as const,
  users: () => ["users"] as const,
  user: (id: string) => ["user", id] as const,
  userCourses: (id: string) => ["userCourses", id] as const,
  userGroups: (id: string) => ["userGroups", id] as const,
};

/**
 * Helper: unwrap service responses that may be axios responses (res.data) or the raw payload.
 */
const unwrapResponse = <T,>(res: unknown): T => {
  if (typeof res === "object" && res !== null && "data" in res) {
    return (res as { data: T }).data;
  }
  return res as T;
};

/**
 * Mappers: transform API payloads into your local `User` shape.
 * Kept defensive to accept slightly different shapes (snake_case or camelCase).
 */
const mapUserApiBaseUser = (api: Partial<UserApiResponse>) => ({
  id: api.id ?? "",
  firstName: api.first_name ?? "",
  lastName: api.last_name ?? "",
  fullname:
    api.fullname ??
    `${api.first_name ?? ""} ${api.last_name ?? ""}`.trim(),
  email: api.email ?? "",
  biography: api.biography ?? "",
  phone: api.phone ?? "",
  avatar: api.avatar ?? "",
  role: api.role ?? "",
  roleId: api.role_id ?? "",
  permissions: api.permissions ?? [],
  permissionTitles: api.permission_titles ?? [],
  groups: api.groups ?? [],
  groupTitles: api.group_titles ?? [],
  username: api.username ?? "",
  active: api.is_active ?? false,
  registered: api.date_joined ?? "",
  lastLogin: api.last_login ?? "",
  deactivateAt: api.deactivated_at ?? "",
});

const mapUserApiToUser = (api: Partial<UserApiResponse>): User => ({
  ...mapUserApiBaseUser(api),
});

const mapUserApiToCurrentUser = (
  api: CurrentUserApiResponse
): CurrentUser => ({
  ...mapUserApiBaseUser(api),
  viewAsToken: api.view_as_token ?? "",
});

/** Map lists */
const mapUserApiToUsers = (list: (UserApiResponse)[]): User[] =>
  list.map(mapUserApiToUser);

/** Courses / groups mappers */
const mapCourseApiToUserCourse = (c: UserCourseApiResponse, userId: string) => ({
  id: c.id,
  title: c.title,
  code: c.code,
  status: c.status,
  enrolledAt: c.created_at,
  updatedAt: c.updated_at,
  userId,
});

const mapGroupApiToUserGroup = (g: UserGroupApiResponse) => ({
  id: g.id,
  title: g.title,
  code: g.code,
  status: g.status,
  createdAt: g.created_at,
  updatedAt: g.updated_at ?? g.created_at,
});

/* -----------------------------------------------------------
   Hooks (all queries & mutations migrated and updated)
   ----------------------------------------------------------- */

/** Query to fetch current authenticated user data */
export function useCurrentUser() {
  const { currentUser, setCurrentUser } = useUserStore();
  
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  
  const { data: user, isFetched: isUserFetched, isSuccess: isUserSuccess } = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUserService,
    refetchOnWindowFocus: false,
    enabled: isAuthenticated,
    initialData: () => currentUser ?? undefined,
    select: data => {
      const fetchedUser = unwrapResponse<CurrentUserApiResponse>(data);

      return mapUserApiToCurrentUser(fetchedUser);
    },
  });
  
  useEffect(() => {
    if (isUserSuccess && user) setCurrentUser(user);
  }, [user, isUserSuccess, setCurrentUser]);
  
  return { user, isUserFetched };
}

/**
 * Add a User
 */
export const useAddUser = () => {
  const { addUser, removeUser } = useUserStore();
  const queryClient = useQueryClient();
  
  return useMutation<User, Error, UserData, { previousUsers: User[]; optimisticId: string }>({
    mutationFn: async (newUserPayload: UserData): Promise<User> => {
      const response = await createUserService(newUserPayload);
      const userData = response.data;
      
      return {
        id: userData.id,
        username: userData.username,
        firstName: userData.first_name,
        lastName: userData.last_name,
        fullname: `${userData.first_name} ${userData.last_name}`,
        email: userData.email,
        biography: userData.biography ?? "",
        role: userData.role,
        roleId: userData.roleId,
        permissions: userData.permissions ?? [],
        permissionTitles: userData.permission_titles ?? [],
        groups: userData.groups ?? [],
        groupTitles: userData.group_titles ?? [],
        active: userData.is_active,
        registered: userData.date_joined,
        lastLogin: userData.last_login,
        deactivateAt: userData.deactivate_at ?? "",
        phone: userData.phone ?? "",
        avatar: userData.avatar ?? "",
      };
    },
    
    onMutate: async (newUserPayload) => {
      await queryClient.cancelQueries({ queryKey: ["users"] });
      
      const previousUsers = queryClient.getQueryData<User[]>(["users"]) ?? [];
      
      const optimisticId = crypto.randomUUID();
      
      const optimisticUser: User = {
        id: optimisticId,
        username: newUserPayload.username,
        firstName: newUserPayload.firstName ?? "",
        lastName: newUserPayload.lastName ?? "",
        fullname: `${newUserPayload.firstName} ${newUserPayload.lastName}`,
        email: newUserPayload.email,
        biography: "",
        role: "",
        roleId: crypto.randomUUID(),
        permissions: [],
        permissionTitles: [],
        groups: [crypto.randomUUID()],
        groupTitles: newUserPayload.groups,
        active: true,
        registered: new Date().toISOString(),
        lastLogin: new Date().toISOString(),
        deactivateAt: "",
        phone: "",
        avatar: "",
      };
      
      queryClient.setQueryData<User[]>(["users"], (oldUsers = []) => [
        ...oldUsers,
        optimisticUser,
      ]);
      addUser(optimisticUser);
      
      return { previousUsers, optimisticId };
    },
    
    onError: (_err, _payload, context) => {
      if (context?.previousUsers) {
        queryClient.setQueryData(["users"], context.previousUsers);
      }
      if (context?.optimisticId) {
        removeUser(context.optimisticId);
      }
    },
    
    onSuccess: (createdUser, _payload, context) => {
      if (!context) return;
      
      queryClient.setQueryData<User[]>(["users"], (oldUsers = []) => {
        const filtered = oldUsers.filter((u) => u.id !== context.optimisticId);
        return [...filtered, createdUser];
      });
      
      removeUser(context.optimisticId);
      addUser(createdUser);
    },
  });
};

/** Query to add a user using CSV */
export const useUploadCSV = () => {
  const { addUser, updateUser } = useUserStore();
  const queryClient = useQueryClient();
  
  return useMutation<UploadCSVResponse, Error, FormData, UploadCSVContext>({
    mutationFn: async (formData) => {
      return await uploadCSVService(formData);
    },
    onMutate: async () => {
      // Cancel any ongoing fetches for users to avoid conflicts
      await queryClient.cancelQueries({ queryKey: ['users'] });
      
      // Get current users cache snapshot
      const previousUsers = queryClient.getQueryData<User[]>(['users']) ?? [];
      
      // Since the CSV upload doesn’t return user objects yet, we can create
      // optimistic placeholder users from the CSV file here if you want.
      // But it's complex parsing FormData here, so maybe skip optimistic users
      // or add a global loading indicator instead.
      
      // Return context for rollback on error
      return { previousUsers };
    },
    onError: (_err, _variables, context) => {
      if (context?.previousUsers) {
        queryClient.setQueryData(['users'], context.previousUsers);
      }
      // Optionally remove optimistic users if you added any in onMutate
    },
    onSuccess: (data) => {
      // Remove any optimistic users if you added placeholders
      
      // Update Zustand store with created users
      data.created.forEach((user) => {
        addUser(user);
      });
      
      // Update Zustand store with updated users
      data.updated.forEach((user) => {
        updateUser(user.id, user);
      });
      
      // Refresh a user list from the server to ensure sync
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  })
};

/**
 * Update a User
 */
export const useUpdateUser = () => {
  const { updateUser } = useUserStore();
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, updatedUser }: { id: string; updatedUser: Partial<User> }) => {
      // API call to update the user
      return updateUserService(id, updatedUser);
    },
    onMutate: async ({ id, updatedUser }) => {
      // Cancel any ongoing queries
      await queryClient.cancelQueries({ queryKey: ['users'] });
      
      // Snapshot previous data for rollback
      const previousUsers = queryClient.getQueryData<User[]>(['users']);
      
      // Optimistically update cache
      queryClient.setQueryData<User[]>(['users'], (oldUsers = []) => {
        return oldUsers.map(user =>
          user.id === id ? { ...user, ...updatedUser } : user
        );
      });
      
      // Update the Zustand store optimistically
      updateUser(id, updatedUser);
      
      // Return snapshot for rollback
      return { previousUsers };
    },
    onError: (_err, _variables, context) => {
      if (context?.previousUsers) {
        queryClient.setQueryData(['users'], context.previousUsers);
      }
    },
    onSuccess: async (updatedFromServer) => {
      // Replace the optimistic user with the actual updated user
      queryClient.setQueryData<User[]>(['users'], (oldUsers = []) =>
        oldUsers.map(user =>
          user.id === updatedFromServer.id ? updatedFromServer : user
        )
      );
      
      // Update Zustand store with the actual data
      updateUser(updatedFromServer.id, updatedFromServer);
    },
  })
};

/** Query to remove a User */
export const useRemoveUser = () => {
  const { removeUser } = useUserStore();
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ( id: string ) => {
      // API call to update the user
      return deleteUserService(id);
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['users'] });
      const previousUsers = queryClient.getQueryData<User[]>(['users']);
      
      queryClient.setQueryData<User[]>(['users'], (oldUsers = []) =>
        oldUsers.filter((user) => user.id !== id)
      );
      
      removeUser(id); // Optimistic update the store
      return { previousUsers }; // Save previous data for rollback
    },
    onError: (_, __, context) => {
      if (context?.previousUsers) {
        queryClient.setQueryData(['users'], context.previousUsers); // Rollback on error
      }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['users'] }); // Ensure server-client sync
      toast.success(data?.message || "User deleted successfully!"); // Optional toast
    },
  });
};

/** Query to create or update a single User */
export const useCreateOrUpdateUser = () => {
  const { createOrUpdateUser } = useUserStore();
  const queryClient = useQueryClient();
  
  return useMutation<
    any,
    unknown,
    User & { password?: string },
    { previousUsers?: User[] }
  >(
    async (user) => {
      const existingUser = useUserStore.getState().users.has(user.id);
      
      const res = existingUser
        ? await updateUserService(user.id, user)
        : await createUserService(user as UserData);
      
      const payload = unwrapResponse<any>(res);
      // Map if necessary
      return ("first_name" in payload || "firstName" in payload) ? mapUserApiToUser(payload) : payload;
    },
    {
      onMutate: async (user) => {
        await queryClient.cancelQueries(QUERY_KEYS.users());
        
        const previousUsers = queryClient.getQueryData<User[]>(QUERY_KEYS.users());
        
        queryClient.setQueryData<User[]>(QUERY_KEYS.users(), (old = []) => {
          const exists = old.some((u) => u.id === user.id);
          if (exists) {
            return old.map((u) => (u.id === user.id ? { ...u, ...user } : u));
          } else {
            return [...old, user];
          }
        });
        
        createOrUpdateUser(user);
        
        return { previousUsers };
      },
      onError: (_, __, context) => {
        if (context?.previousUsers) {
          queryClient.setQueryData(QUERY_KEYS.users(), context.previousUsers);
        }
      },
      onSuccess: () => {
        queryClient.invalidateQueries(QUERY_KEYS.users());
      },
    }
  );
};

/** Query to create or update multiple Users */
export const useCreateOrUpdateUsers = () => {
  const { createOrUpdateUsers } = useUserStore();
  const queryClient = useQueryClient();
  
  return useMutation<any, unknown, (User & { password?: string })[], { previousUsers?: User[] }>(
    async (users) => {
      return Promise.all(
        users.map(async (user) => {
          const existingUser = useUserStore.getState().users.has(user.id);
          if (existingUser) {
            const res = await updateUserService(user.id, user);
            return unwrapResponse<any>(res);
          } else {
            if (!user.password) {
              throw new Error(`Password is required for creating user ${user.id}`);
            }
            const res = await createUserService(user as UserData);
            return unwrapResponse<any>(res);
          }
        })
      );
    },
    {
      onMutate: async (users) => {
        await queryClient.cancelQueries(QUERY_KEYS.users());
        
        const previousUsers = queryClient.getQueryData<User[]>(QUERY_KEYS.users());
        
        queryClient.setQueryData<User[]>(QUERY_KEYS.users(), (old = []) => {
          const updated = [...old];
          users.forEach((newUser) => {
            const idx = updated.findIndex((u) => u.id === newUser.id);
            if (idx !== -1) {
              updated[idx] = { ...updated[idx], ...newUser };
            } else {
              updated.push(newUser);
            }
          });
          return updated;
        });
        
        createOrUpdateUsers(users);
        
        return { previousUsers };
      },
      onError: (_, __, context) => {
        if (context?.previousUsers) {
          queryClient.setQueryData(QUERY_KEYS.users(), context.previousUsers);
        }
      },
      onSuccess: () => {
        queryClient.invalidateQueries(QUERY_KEYS.users());
      },
    }
  );
};

/** Query to get a single User by id */
export const useGetUserById = (id: string, options?: { enabled?: boolean }) => {
  const { getUserById, createOrUpdateUser } = useUserStore();
  
  return useQuery<User | undefined>({
    queryKey: QUERY_KEYS.user(id),
    queryFn: async () => {
      const localUser = getUserById(id);
      if (localUser) {
        return localUser;
      }
      
      const res = await getUserService(id);
      const fetchedUser = unwrapResponse<UserApiResponse>(res);
      
      const transformedUser = mapUserApiToUser(fetchedUser);
      createOrUpdateUser(transformedUser);
      
      return getUserById(id);
    },
    enabled: options?.enabled ?? true,
    staleTime: 1000 * 60 * 5,
    select: (data) => {
      console.log("User fetched successfully", data);
      return data;
    }
  });
};

/** Query to get all courses by a user */
export const useGetUserCourses = (userId: string, options?: { enabled?: boolean }) => {
  const setUserCourses = useUserStore((s) => s.setUserCourses);
  
  return useQuery({
    queryKey: QUERY_KEYS.userCourses(userId),
    queryFn: async () => {
      const res = await getUserCoursesServices(userId);
      const rawCourses = unwrapResponse<UserCourseApiResponse[]>(res);
      
      const normalizedCourses = rawCourses.map((c) => mapCourseApiToUserCourse(c, userId));
      setUserCourses(userId, normalizedCourses);
      
      return null;
    },
    enabled: options?.enabled ?? true,
    staleTime: 1000 * 60 * 5,
    onSuccess: () => {
      console.log("Courses fetched and stored for user:", userId);
    },
    onError: (error) => {
      console.error("Error fetching user courses:", error);
    },
  });
};

/** Query to get all groups by a user */
export const useGetUserGroups = (userId: string, options?: { enabled?: boolean }) => {
  const setUserGroups = useUserStore((s) => s.setUserGroups);
  
  return useQuery({
    queryKey: QUERY_KEYS.userGroups(userId),
    queryFn: async () => {
      const res = await getUserGroupsService(userId);
      const rawGroups = unwrapResponse<UserGroupApiResponse[]>(res);
      
      const normalizedGroups = rawGroups.map(mapGroupApiToUserGroup);
      setUserGroups(userId, normalizedGroups);
      
      return null;
    },
    enabled: options?.enabled ?? true,
    staleTime: 1000 * 60 * 5,
    onSuccess: () => {
      console.log("Groups fetched and stored for user:", userId);
    },
    onError: (error) => {
      console.error("Error fetching user groups:", error);
    },
  });
};

/** Query to load all Users */
export const useLoadAllUsers = (options?: { enabled?: boolean }) => {
  const { loadAllUsers, createOrUpdateUsers } = useUserStore();
  
  return useQuery<User[]>({
    queryKey: QUERY_KEYS.users(),
    queryFn: async () => {
      const localUsers = loadAllUsers();
      if (localUsers.length > 0) {
        return localUsers;
      }
      
      const res = await getAllUsersService();
      const fetchedUsers = unwrapResponse<UserApiResponse[]>(res);
      
      const transformedUserData = mapUserApiToUsers(fetchedUsers);
      createOrUpdateUsers(transformedUserData);
      
      return loadAllUsers();
    },
    enabled: options?.enabled ?? true,
    staleTime: 1000 * 60 * 5,
    select: (data) => {
      console.log("Successfully fetched all users:", data);
      return {
        ...data,
      };
    },
    meta: {
      onError: (error: DefaultError) => {
        console.log("Failed to load all users:", error);
      }
    },
  });
};

/** Query to change user email */
export const useChangeEmail = (userId: string) => {
  const updateUser = useUserStore((s) => s.updateUser);
  const queryClient = useQueryClient();
  
  return useMutation<User, unknown, ChangeEmailPayload, { previousUsers?: User[] }>(
    async (payload: ChangeEmailPayload) => {
      const res = await changeEmailService(userId, payload);
      const payloadData = unwrapResponse<any>(res);
      // map if needed
      return ("first_name" in payloadData || "firstName" in payloadData)
        ? mapUserApiToUser(payloadData)
        : (payloadData as User);
    },
    {
      onMutate: async (payload) => {
        await queryClient.cancelQueries(QUERY_KEYS.users());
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
    }
  );
};

/** Query to change user password */
export const useUpdatePassword = (userId: string) => {
  return useMutation(async (payload: UpdatePasswordPayload) => {
    const res = await updatePasswordService(userId, payload);
    return unwrapResponse<any>(res);
  }, {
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
            toast.error(`Current Password: ${oldPasswordError}`);
          } else if (newPasswordError) {
            toast.error(`New Password: ${newPasswordError}`);
          } else {
            toast.error(data.message || "Password update failed.");
          }
        } else {
          toast.error(data?.message || "Password update failed.");
        }
      } else {
        toast.error("An unexpected error occurred while updating the password.");
      }
    },
  });
};
