import {
  Permission,
  RawPermission
} from "@/features/permissions/lib/types/permissionTypes";

export interface RoleData {
  name: string;
  permissions: string[];
  allPermissions: Permission[];
}

export interface Role extends RoleData {
  id: string;
  usersCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface RoleApiResponse {
  url: string;
  id: string;
  name: string;
  permissions: string[];
  all_permissions: RawPermission[];
  users_count: number;
  created_at: string;
  updated_at: string;
}
