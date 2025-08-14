import { AxiosError } from "axios";
import { axiosInstance } from '@/features/auth/lib/axiosInstance';
import { getBaseApiSSR } from "@/features/auth/lib/getBaseApiSSR";
import handleAxiosError from "@/features/auth/lib/handleAxiosError";

// Describe the login payload structure
interface LoginPayload {
    username: string; // username or email
    password: string;
}

// Describe the login response structure
interface LoginResponseData {
    message: string;
}

interface ServerResponse {
    message: string;
    detail?: string;
}

// Custom Error class to preserve server response details
export class AuthError extends Error {
    responseData?: ServerResponse;

    constructor(message: string, responseData?: ServerResponse) {
        super(message);
        this.name = 'AuthError';
        this.responseData = responseData;
    }
}

// Describe the response of refresh token API call
interface RefreshTokenResponseData { access: string; }

// Call API for login
export const signInService = async ( payload: LoginPayload)=> {
    try {
        return await axiosInstance.post<LoginResponseData>('token/', payload);
    } catch (error: unknown) {

        // If the error is an Axios error, capture the relevant details
        if (error instanceof AxiosError && error.response) {
            const { status, data } = error.response;

            // Reformat a message
            const message = data?.detail || data?.message || 'Login failed.';

            // Rethrow a custom AuthError with response detail
            throw new AuthError(`Server Error [${status}]: ${message}`, data);
        } else {
            // Rethrow a generic error for non-Axios errors
            throw new AuthError('An unknown error occurred while logging in.');
        }

    }
};

// Get Session data
export const getAuthDataService = async () => {
    try {
        return await axiosInstance.get('/get-auth-data/');
    } catch (error: unknown) {
        handleAxiosError(error);
        throw error;
    }
}

// Call API to refresh token
export const refreshTokenService = async () => {
    try {
        return await axiosInstance.post<RefreshTokenResponseData>('token/refresh/');
    } catch (error: unknown) {

        // If the error is an Axios error, capture the relevant details
        if (error instanceof AxiosError && error.response) {
            const { status, data } = error.response;

            // Reformat a message
            const message = data?.detail || data?.message || 'Token refresh unsuccessful.';

            // Rethrow a custom AuthError with response detail
            throw new AuthError(`Server Error [${status}]: ${message}`, data);
        } else {
            // Rethrow a generic error for non-Axios errors
            throw new AuthError('An unknown error occurred while refreshing token.');
        }

    }
};

// Call API to logout and blacklist token
export const blacklistService = async () => {
    try {
        return await axiosInstance.post('token/blacklist/');
    } catch (error: unknown) {
        handleAxiosError(error);
        throw error;
    }
};

/**
 * Get a new access token from the refresh cookie (CSR/API routes).
 */
export async function refreshTokenServiceCSR() {
    try {
        const response = await axiosInstance.post('token/refresh/');
        return response.data;
    } catch (error: unknown) {
        handleAxiosError(error);
        throw error;
    }
}

/**
 * Get a new access token from the refresh cookie (SSR-safe).
 */
export async function refreshTokenServiceSSR(cookies: string) {
    const baseApi = await getBaseApiSSR();
    const url = `${baseApi}/token/refresh/`;
    
    const res = await fetch(url, {
        method: "POST",
        headers: { Cookie: cookies },
        credentials: "include",
    });
    
    if (!res.ok) {
        throw new Error("Unable to refresh access token");
    }
    
    const { access } = await res.json();
    return access;
}
