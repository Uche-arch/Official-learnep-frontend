import { createContext } from "react";

export interface AuthContextProps {
    userId: string | null,
    organizationId: string | null,
    isAuthenticated: boolean,
    role: string | null,
    viewAsRole: string | null,
    permissions: string[],
    switchViewAsRole: (role: string) => void,
    fetchAuthData: () => void;
    clearAuthData: () => void;
    updateAccessToken: (token: string | null) => void;
    updateSignedRole: (role: string | null) => void;
}

export const AuthContext = createContext<AuthContextProps | undefined>(undefined)