export interface UserAuthData {
    userId: string;
    organizationId: string;
    role: string;
    permissions: string[];
}

export type AuthData = {
    isAuthenticated: boolean;
    viewAsRole: string | null;
};