"use client";

import { useEffect } from "react";
import { toast } from "react-toastify";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { useAuthStore } from "@/features/auth/stores/authStore";
import { useUserStore } from "@/features/users/stores/userStore";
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
import { DefaultError } from "@tanstack/query-core";
import { Group, GroupApiResponse } from "@/features/groups/lib/types/groupTypes";
import { Course, CourseApiResponse } from "@/features/courses/lib/types/courseType";
import {
  ChangeEmailPayload,
  CurrentUser,
  CurrentUserApiResponse,
  UpdatePasswordPayload,
  UploadCSVContext,
  UploadCSVResponse,
  User,
  UserApiResponse,
  UserData,
} from "@/features/users/lib/types/userTypes";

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
  role: api.role ?? null,
  roleName: api.role_name ?? "",
  permissions: api.permission_codenames ?? [],
  groups: api.groups ?? [],
  groupTitles: api.group_titles ?? [],
  username: api.username ?? "",
  active: api.is_active ?? false,
  registered: api.date_joined ?? "",
  lastLogin: api.last_login ?? "",
  deactivateAt: api.deactivated_at ?? "",
});

const mapUserApiToCurrentUser = (
  api: CurrentUserApiResponse
): CurrentUser => ({
  ...mapUserApiBaseUser(api),
  viewAsToken: api.view_as_token ?? "",
});

/** Query to fetch current authenticated user data */
export function useCurrentUser(options?: { enabled?: boolean }) {
  const currentUser = useUserStore((state) => state.currentUser);
  const setCurrentUser = useUserStore((state) => state.setCurrentUser);
  
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  
  const { data: user, isFetched: isUserFetched, isSuccess: isUserSuccess } = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUserService,
    refetchOnWindowFocus: false,
    enabled: options?.enabled ?? isAuthenticated,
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
  const queryClient = useQueryClient();
  const addUser = useUserStore((state) => state.addUser);
  const removeUser = useUserStore((state) => state.removeUser);
  
  return useMutation({
    mutationFn: async (newUserPayload: UserData): Promise<User> => {
      const response = await createUserService(newUserPayload);
      const userData = response.data;
      
      return {
        id: userData.id,
        username: userData.username,
        firstName: userData.first_name,
        lastName: userData.last_name,
        fullname: userData.fullname,
        email: userData.email,
        biography: userData.biography ?? "",
        role: userData.role,
        roleName: userData.role_name,
        permissions: userData.permission_codenames ?? [],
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
      await queryClient.cancelQueries({ queryKey: QUERY_KEYS.users() });
      
      const previousUsers = queryClient.getQueryData<User[]>(QUERY_KEYS.users()) ?? [];
      
      const optimisticId = crypto.randomUUID();
      
      const optimisticUser: User = {
        id: optimisticId,
        username: newUserPayload.username,
        firstName: newUserPayload.firstName ?? "",
        lastName: newUserPayload.lastName ?? "",
        fullname: `${newUserPayload.firstName ?? ""} ${newUserPayload.lastName ?? ""}`.trim(),
        email: newUserPayload.email,
        biography: newUserPayload.biography ?? "",
        role: newUserPayload.role ?? null,
        roleName: "",
        permissions: [],
        groups: [],
        groupTitles: newUserPayload.groups ?? [],
        active: newUserPayload.active ?? true,
        registered: new Date().toISOString(),
        lastLogin: new Date().toISOString(),
        deactivateAt: newUserPayload.deactivateAt ?? "",
        phone: "",
        avatar: "",
      };
      
      // Add to React Query cache
      queryClient.setQueryData<User[]>(QUERY_KEYS.users(), (old = []) => [...old, optimisticUser]);
      
      // Add to Zustand
      addUser(optimisticUser);
      
      return { previousUsers, optimisticId };
    },
    
    // Rollback on error
    onError: (_err, _payload, context) => {
      if (!context) return;
      
      queryClient.setQueryData(QUERY_KEYS.users(), context.previousUsers);
      if (context.optimisticId) removeUser(context.optimisticId);
    },
    
    // Replace optimistic user with actual user from backend
    onSuccess: (createdUser, _payload, context) => {
      if (!context) return;
      
      queryClient.setQueryData<User[]>(QUERY_KEYS.users(), (old = []) => {
        const filtered = old.filter((u) => u.id !== context.optimisticId);
        return [...filtered, createdUser];
      });
      
      // Keep Zustand in sync
      removeUser(context.optimisticId);
      addUser(createdUser);
    },
    
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.users() });
    },
  });
};

/** Query to add a user using CSV */
export const useUploadCSV = () => {
  const queryClient = useQueryClient();
  const addUser = useUserStore((state) => state.addUser);
  const updateUser = useUserStore((state) => state.updateUser);
  
  return useMutation<UploadCSVResponse, Error, FormData, UploadCSVContext>({
    mutationFn: async (formData) => {
      return await uploadCSVService(formData);
    },
    onMutate: async () => {
      // Cancel any ongoing fetches for users to avoid conflicts
      await queryClient.cancelQueries({ queryKey: QUERY_KEYS.users() });
      
      // Get current users cache snapshot
      const previousUsers = queryClient.getQueryData<User[]>(QUERY_KEYS.users()) ?? [];
      
      // Since the CSV upload doesn’t return user objects yet, we can create
      // optimistic placeholder users from the CSV file here if you want.
      // But it's complex parsing FormData here, so maybe skip optimistic users
      // or add a global loading indicator instead.
      
      // Return context for rollback on error
      return { previousUsers };
    },
    onError: (_err, _variables, context) => {
      if (context?.previousUsers) {
        queryClient.setQueryData(QUERY_KEYS.users(), context.previousUsers);
      }
      // Optionally remove optimistic users if you added any in onMutate
    },
    onSuccess: (data) => {
      // Update Zustand store with created users
      data.created.forEach((user) => {
        addUser(user);
      });
      
      // Update Zustand store with updated users
      data.updated.forEach((user) => {
        updateUser(user.id, user);
      });
      
      // Refresh a user list from the server to ensure sync
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.users() });
    },
  })
};

/**
 * Update a User
 */
export const useUpdateUser = () => {
  const queryClient = useQueryClient();
  const updateUser = useUserStore((state) => state.updateUser);
  
  return useMutation({
    mutationFn: async ({ id, updatedUser }: { id: string; updatedUser: Partial<UserData> }) => {
      const payload = {
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        email: updatedUser.email,
        biography: updatedUser.biography,
        role: updatedUser.role,
        groups: updatedUser.groups,
        username: updatedUser.username,
        active: updatedUser.active,
        deactivateAt: updatedUser.deactivateAt,
      };
      
      const cleanedPayload = Object.fromEntries(
        Object.entries(payload).filter(([_, v]) => v !== undefined && v !== null)
      );
      
      // API call to update the user
      const response = await updateUserService(id, cleanedPayload);
      return response.data ?? response;
    },
    onMutate: async ({ id, updatedUser }) => {
      await queryClient.cancelQueries({ queryKey: QUERY_KEYS.users() });
      
      // Snapshot current list
      const previousUsers = queryClient.getQueryData<User[]>(QUERY_KEYS.users());
      
      // Try to get current user from cache
      const currentUser = previousUsers?.find((u) => u.id === id);
      
      // Create an optimistic user with the latest edited fields merged in
      const optimisticUser = {
        ...currentUser,
        ...updatedUser,
      } as User;
      
      // Update React Query cache optimistically
      queryClient.setQueryData<User[]>(QUERY_KEYS.users(), (oldUsers = []) =>
        oldUsers.map((u) => (u.id === id ? optimisticUser : u))
      );
      
      // Update Zustand store optimistically
      updateUser(id, optimisticUser);
      
      // Return rollback snapshot
      return { previousUsers };
    },
    onError: (_err, _variables, context) => {
      if (context?.previousUsers) {
        queryClient.setQueryData(QUERY_KEYS.users(), context.previousUsers);
      }
    },
    onSuccess: async (updatedFromServer) => {
      // Replace the optimistic user with the actual updated user
      queryClient.setQueryData<User[]>(QUERY_KEYS.users(), (oldUsers = []) =>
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
  const queryClient = useQueryClient();
  const removeUser = useUserStore((state) => state.removeUser);
  
  return useMutation({
    mutationFn: async ( id: string ) => {
      // API call to update the user
      return deleteUserService(id);
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: QUERY_KEYS.users() });
      const previousUsers = queryClient.getQueryData<User[]>(QUERY_KEYS.users());
      
      queryClient.setQueryData<User[]>(QUERY_KEYS.users(), (oldUsers = []) =>
        oldUsers.filter((user) => user.id !== id)
      );
      
      removeUser(id); // Optimistic update the store
      return { previousUsers }; // Save previous data for rollback
    },
    onError: (_, __, context) => {
      if (context?.previousUsers) {
        queryClient.setQueryData(QUERY_KEYS.users(), context.previousUsers); // Rollback on error
      }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.users() }); // Ensure server-client sync
      toast.success(data?.message || "User deleted successfully!"); // Optional toast
    },
  });
};

/** Query to create or update a single User */
export const useCreateOrUpdateUser = () => {
  const queryClient = useQueryClient();
  const createOrUpdateUser = useUserStore((state) => state.createOrUpdateUser);
  
  return useMutation({
    mutationFn: (user: User & { password?: string }) => {
      // Check if a user already exists by looking in the store or by some other identifier
      const existingUser = useUserStore.getState().users.has(user.id);
      
      return existingUser
        ? updateUserService(user.id, user)
        : createUserService(user as UserData);
    },
    onMutate: async (user) => {
      await queryClient.cancelQueries({ queryKey: QUERY_KEYS.users() });
      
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
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.users() });
    },
  })
};

/** Query to create or update multiple Users */
export const useCreateOrUpdateUsers = () => {
  const queryClient = useQueryClient();
  const createOrUpdateUsers = useUserStore((state) => state.createOrUpdateUsers);
  
  return useMutation({
    mutationFn: async (users: (User & { password?: string })[]) => {
      return Promise.all(
        users.map((user) => {
          const existingUser = useUserStore.getState().users.has(user.id);
          
          if (existingUser) {
            return updateUserService(user.id, user);
          } else {
            if (!user.password) {
              throw new Error(`Password is required for creating user ${user.id}`);
            }
            return createUserService(user as UserData);
          }
        })
      );
    },
    onMutate: async (users) => {
      await queryClient.cancelQueries({ queryKey: QUERY_KEYS.users() });
      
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
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.users() });
    },
  })
};

/** Query to get a single User by id */
export const useGetUserById = (id: string, options?: { enabled?: boolean }) => {
  const getUserById = useUserStore((state) => state.getUserById);
  const createOrUpdateUser =useUserStore((state) => state.createOrUpdateUser);
  
  const { data: user, isSuccess: isUserSuccess, refetch } = useQuery({
    queryKey: QUERY_KEYS.user(id),
    queryFn: async () => getUserService(id),
    enabled: options?.enabled ?? true,
    staleTime: 1000 * 60 * 5,
    initialData: () => {
      const stored = getUserById(id);
      return stored ? { ...stored } as unknown as UserApiResponse : undefined;
    },
    select: (data) => {
      console.log("User fetched successfully", data);
      
      return {
        id: data.id,
        firstName: data.firstName || data.first_name,
        lastName: data.lastName || data.last_name,
        fullname: data.fullname,
        email: data.email,
        biography: data.biography,
        phone: data.phone,
        avatar: data.avatar,
        role: data.role,
        roleName: data.roleName || data.role_name,
        permissions: data.permissions || data.permission_names,
        groups: data.groups,
        groupTitles: data.groupTitles || data.group_titles,
        username: data.username,
        active: data.active || data.is_active,
        registered: data.registered || data.date_joined,
        lastLogin: data.lastLogin || data.last_login,
        deactivateAt: data.deactivatedAt || data.deactivated_at,
      };
    },
  });
  
  useEffect(() => {
    if (isUserSuccess && user) createOrUpdateUser(user);
  }, [createOrUpdateUser, isUserSuccess, user]);
  
  return { user, isUserSuccess, refetch };
};

/** Query to get all courses by a user */
export const useGetUserCourses = (userId: string, options?: { enabled?: boolean }) => {
  const setUserCourses = useUserStore((state) => state.setUserCourses);
  
  const { data: userCourses, isSuccess: isUserCoursesSuccess, refetch } = useQuery({
    queryKey: QUERY_KEYS.userCourses(userId),
    queryFn: async () => getUserCoursesServices(userId),
    enabled: options?.enabled ?? true,
    staleTime: 1000 * 60 * 5,
    select: (data) => {
      // Transform to fit the course structure
      return data.map((course: CourseApiResponse): Course => ({
        id: course.id,
        title: course.title,
        slug: course.slug,
        description: course.description,
        groups: course.groups,
        groupTitles: course.group_titles,
        image: course.image,
        code: course.code,
        status: course.status,
        price: course.price,
        category: course.category,
        settings: course.settings,
        requirements: course.requirements,
        outcomes: course.outcomes,
        createdAt: course.created_at,
        updatedAt: course.updated_at,
      }));
    },
  });
  
  useEffect(() => {
    if (isUserCoursesSuccess && userCourses) setUserCourses(userId, userCourses);
  }, [isUserCoursesSuccess, setUserCourses, userCourses, userId]);
  
  return { userCourses, isUserCoursesSuccess, refetch };
};

/** Query to get all groups by a user */
export const useGetUserGroups = (userId: string, options?: { enabled?: boolean }) => {
  const setUserGroups = useUserStore((s) => s.setUserGroups);
  
  const { data: userGroups, isSuccess: isUserGroupsSuccess, refetch } = useQuery({
    queryKey: QUERY_KEYS.userGroups(userId),
    queryFn: async () => await getUserGroupsService(userId),
    enabled: options?.enabled ?? true,
    staleTime: 1000 * 60 * 5,
    select: (data) => {
      // Transform to fit group structure
      return data.map((group: GroupApiResponse): Group => ({
        id: group.id,
        title: group.title,
        slug: group.slug,
        description: group.description,
        users: group.users,
        usersCount: group.users_count,
        code: group.code,
        status: group.status,
        image: group.image,
        createdAt: group.created_at,
        updatedAt: group.created_at,
      }));
    },
  });
  
  useEffect(() => {
    if (isUserGroupsSuccess && userGroups ) setUserGroups(userId, userGroups);
  }, [isUserGroupsSuccess, setUserGroups, userGroups, userId]);
  
  return { userGroups, isUserGroupsSuccess, refetch };
};

/** Query to load all Users */
export const useLoadAllUsers = (options?: { enabled?: boolean }) => {
  const loadAllUsers = useUserStore((state) => state.loadAllUsers);
  const createOrUpdateUsers = useUserStore((state) => state.createOrUpdateUsers);
  
  const localUsers = loadAllUsers();
  
  const { data: users, isSuccess: isUsersSuccess, refetch } = useQuery({
    queryKey: QUERY_KEYS.users(),
    queryFn: async () => getAllUsersService(),
    enabled: options?.enabled ?? true,
    initialData: () => (localUsers.length > 0 ? localUsers : undefined),
    select: (data) => {
      console.log("Successfully fetched all users:", data);
      // Transformed to match the store structure
      return  data.map((user: UserApiResponse): User => ({
        id: user.id,
        firstName: user.first_name,
        lastName: user.last_name,
        fullname: user.fullname,
        email: user.email,
        biography: user.biography,
        phone: user.phone,
        avatar: user.avatar,
        role: user.role,
        roleName: user.role_name,
        permissions: user.permission_codenames,
        groups: user.groups,
        groupTitles: user.group_titles,
        username: user.username,
        active: user.is_active,
        registered: user.date_joined,
        lastLogin: user.last_login,
        deactivateAt: user.deactivated_at,
      }));
    },
    meta: {
      onError: (error: DefaultError) => {
        console.log("Failed to load all users:", error);
      }
    },
  });
  
  useEffect(() => {
    if (isUsersSuccess && users) createOrUpdateUsers(users);
  }, [createOrUpdateUsers, isUsersSuccess, users]);
  
  return { users, isUsersSuccess, refetch };
};

/** Query to change user email */
export const useChangeEmail = (userId: string) => {
  const queryClient = useQueryClient();
  const updateUser = useUserStore((state) => state.updateUser);
  
  return useMutation({
    mutationFn: async (payload: ChangeEmailPayload) => {
      // API call to change email
      const response = await changeEmailService(userId, payload);
      return response.data;
    },
    onMutate: async (payload) => {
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
export const useUpdatePassword = (userId: string) => {
  return useMutation({
    mutationFn: async (payload: UpdatePasswordPayload) => {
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