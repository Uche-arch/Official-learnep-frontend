import { createContext } from "react";
import { CurrentUser } from "@/features/users/lib/types/userTypes";
import { Role } from "@/features/roles/lib/types/roleTypes";
import { Permission } from "@/features/permissions/lib/types/permissionTypes";
import { Organization } from "@/features/organization/lib/types/organizationTypes";

export interface AuthContextProps {
    user: CurrentUser | undefined;
    isUserFetched: boolean;
    organization: Organization | undefined;
    isOrganizationFetched: boolean;
    roles: Role[];
    permissions: Permission[];
    isPermissionsFetched: boolean;
    isRolesFetched: boolean;
    isAuthenticated: boolean,
    isAdmin: boolean,
    viewAsRole: string | null,
    switchViewAsRole: (role: string) => void,
    clearAuthData: () => void;
}

export const AuthContext = createContext<AuthContextProps | undefined>(undefined)