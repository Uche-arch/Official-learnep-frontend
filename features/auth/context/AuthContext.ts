import React, { createContext } from "react";
import { CurrentUser } from "@/features/users/lib/types/userTypes";
import { Role } from "@/features/roles/lib/types/roleTypes";
import { Organization } from "@/features/organization/lib/types/organizationTypes";

export interface AuthContextProps {
    user: CurrentUser | undefined;
    isUserFetched: boolean;
    organization: Organization | undefined;
    isOrganizationFetched: boolean;
    roles: Role[];
    isRolesFetched: boolean;
    isAuthenticated: boolean,
    viewAsRole: string | null,
    setViewAsRole: React.Dispatch<React.SetStateAction<string | null>>,
    switchViewAsRole: (role: string) => void,
    clearAuthData: () => void;
}

export const AuthContext = createContext<AuthContextProps | undefined>(undefined)