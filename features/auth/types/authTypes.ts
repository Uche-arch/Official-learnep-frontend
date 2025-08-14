export interface UserAuthData {
    userId: string;
    organizationId: string;
    role: string;
    permissions: string[];
}


export type AuthData = {
    isAuthenticated: boolean;
    userId: string | null;
    organizationId: string | null;
    role: string | null;
    permissions: string[];
    viewAsRole: string | null;
};