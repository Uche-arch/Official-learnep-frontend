import axios, { AxiosError, AxiosHeaders, InternalAxiosRequestConfig } from "axios";
import Cookies from "js-cookie";
import { getBaseApiCSR } from "@/features/auth/lib/getBaseApiCSR";
import { refreshTokenServiceCSR } from "@/features/auth/services/authServices";
import {
  clearAccessToken,
  getAccessToken,
  setAccessToken,
} from "@/features/auth/stores/tokenStore";

/**
 * Endpoints that don't require auth headers.
 */
const publicEndpoints = [
  "token/",
  "token/refresh/",
  "email-verification/",
];

/**
 * Endpoints that shouldn't retry on 401.
 */
const authEndpoints = [
  "token/",
  "token/refresh/",
  "token/blacklist/",
  "email-verification/",
];

// Queue for requests waiting for token refresh
let isRefreshing = false;
let refreshSubscribers: ((token: string) => void)[] = [];

// Subscribe requests to wait until refresh finishes
const subscribeTokenRefresh = (cb: (token: string) => void) => {
  refreshSubscribers.push(cb);
};

// Notify all queued requests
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
 * Request interceptor: attach Authorization and CSRF headers.
 */
axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const isPublic = publicEndpoints.some((endpoint) =>
      config.url?.includes(endpoint)
    );
    
    if (!isPublic) {
      // Always read access token from memory (or cookie fallback)
      let token = getAccessToken();
      if (!token) {
        token = Cookies.get("access"); // fallback to cookie
        if (token) setAccessToken(token);
      }
      
      if (token) {
        config.headers = config.headers ?? new AxiosHeaders();
        config.headers.set("Authorization", `Bearer ${token}`);
      } else {
        delete config.headers?.["Authorization"];
      }
    }
    
    // Attach CSRF token only for state-changing requests
    const csrfToken = Cookies.get("csrftoken");
    if (csrfToken && ["post", "put", "patch", "delete"].includes(config.method || "")) {
      config.headers["X-CSRFToken"] = csrfToken;
    }
    
    return config;
  },
  (error: AxiosError) => Promise.reject(error)
);

/**
 * Response interceptor: handle token refresh on 401.
 */
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };
    
    const isAuthEndpoint = authEndpoints.some((endpoint) =>
      originalRequest.url?.includes(endpoint)
    );
    
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !isAuthEndpoint
    ) {
      originalRequest._retry = true;
      
      if (isRefreshing) {
        // Queue until refresh completes
        return new Promise((resolve) => {
          subscribeTokenRefresh((access) => {
            originalRequest.headers =
              originalRequest.headers ?? new AxiosHeaders();
            originalRequest.headers.set("Authorization", `Bearer ${access}`);
            resolve(axiosInstance(originalRequest));
          });
        });
      }
      
      isRefreshing = true;
      
      try {
        // Call refresh endpoint (sets cookies)
        await refreshTokenServiceCSR();
        
        // Read new access token from cookie
        const access = Cookies.get("access");
        if (!access) {
          clearAccessToken();
          refreshSubscribers = [];
          return Promise.reject(new Error("No access token found after refresh."));
        }
        
        // Save in memory
        setAccessToken(access);
        
        // Notify queued requests
        onRefreshed(access);
        
        // Retry original request
        originalRequest.headers =
          originalRequest.headers ?? new AxiosHeaders();
        originalRequest.headers.set("Authorization", `Bearer ${access}`);
        
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        clearAccessToken();
        refreshSubscribers = [];
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }
    
    // Pass through other errors
    return Promise.reject(error);
  }
);
