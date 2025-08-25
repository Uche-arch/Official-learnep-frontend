import axios, {AxiosError, AxiosHeaders, InternalAxiosRequestConfig} from "axios";
import Cookies from "js-cookie";
import { getBaseApiCSR } from "@/features/auth/lib/getBaseApiCSR";
import { getSignedViewAsRole } from "@/features/auth/stores/viewAsRoleStore";
import { refreshTokenServiceCSR } from "@/features/auth/services/authServices";
import {
  clearAccessToken,
  getAccessToken,
  setAccessToken
} from "@/features/auth/stores/tokenStore";

/**
 * Endpoints that don't require auth headers.
 */
const publicEndpoints = [
  'token/',
  'token/refresh/',
  'email-verification/',
];

/**
 * Endpoints that doesn't requre retry.
 */
const authEndpoints = [
  'token/',
  'token/refresh/',
  'token/blacklist/',
  'email-verification/',
];

// Queue for requests waiting for token refresh
let isRefreshing = false;
let refreshSubscribers: ((token: string) => void)[] = [];

// Helper: add subscribers to be called once refresh finishes
const subscribeTokenRefresh = (cb: (token: string) => void) => {
  refreshSubscribers.push(cb);
};

// Helper: notify all queued requests with new token
const onRefreshed = (token: string) => {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
};

/**
 * Create a reusable Axios instance.
 */
export const axiosInstance = axios.create({
  timeout: 10000,
  withCredentials: true,
  baseURL: getBaseApiCSR(),
});

/**
 * Request interceptor: attach Authorization and signed role header.
 */
axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const isPublic = publicEndpoints.some((endpoint) =>
      config.url?.includes(endpoint)
    );
    
    if (!isPublic) {
      // Attach token if present
      const token = getAccessToken();
      if (token) {
        config.headers = config.headers ?? new AxiosHeaders();
        config.headers.set("Authorization", `Bearer ${token}`);
      } else {
        delete config.headers["Authorization"];
      }
      
      // Attach signed view-as a role if present
      const signedRole = getSignedViewAsRole();
      if (signedRole) {
        config.headers = config.headers ?? new AxiosHeaders();
        config.headers.set("x-initial-role", signedRole);
      } else {
        delete config.headers["x-initial-role"];
      }
    }
    
    // Attach CSRF token only for state-changing requests
    const csrfToken = Cookies.get("csrftoken");
    
    if (csrfToken && ["post", "put", "patch", "delete"].includes(config.method || "")) {
      config.headers["X-CSRFToken"] = csrfToken;
      console.log("Attaching CSRFToken:", csrfToken);
    }
    
    return config;
  },
  (error: AxiosError) => Promise.reject(error)
);

/**
 * Response interceptor: handle token refresh on 401.
 */
axiosInstance.interceptors.response.use(
  (response) => {
    // If backend gives an initial access token in response headers, store it
    const initialAccess = response.headers["x-initial-access"];
    if (initialAccess && !getAccessToken()) {
      setAccessToken(initialAccess as string);
    }
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };
    
    const authEndpoint = authEndpoints.some((endpoint) =>
      originalRequest.url?.includes(endpoint)
    );
    
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !authEndpoint
    ) {
      originalRequest._retry = true;
      
      if (isRefreshing) {
        // Queue requests until refresh finishes
        return new Promise((resolve) => {
          subscribeTokenRefresh((access) => {
            originalRequest.headers =
              originalRequest.headers ?? new AxiosHeaders();
            originalRequest.headers.set("Authorization", `Bearer ${access}`);
            
            // Ensure signed role header is preserved
            const signedRole = getSignedViewAsRole();
            if (signedRole) {
              originalRequest.headers.set("x-initial-role", signedRole);
            }
            
            resolve(axiosInstance(originalRequest));
          });
        });
      }
      
      isRefreshing = true;
      
      try {
        const response = await refreshTokenServiceCSR();
        
        if (response.status !== 200) {
          return Promise.reject(
            new Error(`Refresh failed with status ${response.status}`)
          );
        }
        
        const access = response.data?.access;
        if (!access || typeof access !== "string") {
          return Promise.reject(
            new Error("No valid access token returned from refresh.")
          );
        }
        
        // Store token in memory
        setAccessToken(access);
        isRefreshing = false;
        onRefreshed(access);
        
        // Ensure request headers
        originalRequest.headers =
          originalRequest.headers ?? new AxiosHeaders();
        originalRequest.headers.set("Authorization", `Bearer ${access}`);
        
        // Preserve signed role
        const signedRole = getSignedViewAsRole();
        if (signedRole) {
          originalRequest.headers.set("x-initial-role", signedRole);
        }
        
        return axiosInstance(originalRequest);
        
      } catch (refreshError) {
        // Clear stored authentication data
        clearAccessToken();
        isRefreshing = false;
        refreshSubscribers = [];
        
        // Reject refresh error
        return Promise.reject(refreshError);
      } finally {
        // Reset refresh state
        isRefreshing = false;
      }
    }
    
    // Reject other errors
    return Promise.reject(error);
  }
);
