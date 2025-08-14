"use client";

import { useEffect } from "react";
import axiosInstance from "@/features/auth/lib/axiosInstance";
import { useBaseApi } from "@/features/auth/hooks/useBaseApi";
import { AxiosError, AxiosRequestConfig, AxiosResponse } from "axios";

interface SetupAxiosInterceptorsParams {
  clearAuthData: () => void;
  refreshTokenService: () => Promise<AxiosResponse>;
}

export function useAxiosSetup({
  clearAuthData,
  refreshTokenService,
}: SetupAxiosInterceptorsParams) {
  const baseApi = useBaseApi();
  
  useEffect(() => {
    if (!baseApi) return;
    
    // Set baseURL dynamically on the axios instance
    axiosInstance.defaults.baseURL = baseApi;
    
    let isRefreshing = false;
    let pendingRequests: (() => void)[] = [];
    
    const requestInterceptor = axiosInstance.interceptors.request.use(
      (config) => {
        const publicEndpoints = [
          "token/",
          "token/refresh/",
          "email-verification/",
        ];
        
        // Skip adding credentials for public endpoints
        if (
          config.url &&
          publicEndpoints.some((url) => config.url?.includes(url))
        ) {
          return config;
        }
        // Add auth headers here if needed, or leave it to auth logic elsewhere
        return config;
      },
      (error: AxiosError) => Promise.reject(error)
    );
    
    // Response interceptor for handling token refresh logic
    const responseInterceptor = axiosInstance.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        // Try to resolve the error
        const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };
        
        // Skip retry for auth endpoints
        const authEndpoints = [
          "token/",
          "token/refresh/",
          "token/blacklist/",
          "email-verification/",
        ];
        
        if (
          originalRequest &&
          authEndpoints.some((url) => originalRequest.url?.includes(url))
        ) {
          return Promise.reject(error);
        }
        
        // Check if the error is due to an expired token
        // and the request hasn't retried yet.
        // Handle 401 errors and retry logic
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;
          
          if (isRefreshing) {
            // Queue the request while the token is being refreshed
            return new Promise((resolve, reject) => {
              pendingRequests.push(() => {
                axiosInstance(originalRequest)
                  .then(resolve)
                  .catch(reject);
              });
            });
          }
          
          // Start the refresh process
          isRefreshing = true;
          
          try {
            // Call refresh token API
            const response = await refreshTokenService();
            
            if (response.status === 200) {
              // Resolve all pending queued requests
              pendingRequests.forEach((callback) => callback());
              pendingRequests = [];  // Clear the queue
              
              // Retry the original request
              return axiosInstance(originalRequest);
            }
          } catch (refreshError) {
            // Reject all queued requests on refresh failure
            pendingRequests.forEach((callback) => callback());
            pendingRequests = []; // Clear the queue
            
            // Clear all stored authentication data
            clearAuthData();
            
            // Redirect to the login page or preferably show signin modal
            
            // Reject refresh error
            return Promise.reject(refreshError);
          } finally {
            // Reset refresh state
            isRefreshing = false;
          }
        }
        
        // Handle other errors
        if ([401, 403].includes(error.response?.status ?? 0)) {
          clearAuthData();
          
          // Trigger re-authentication here
          
          // Stop further execution and reject
          return Promise.reject(error);
        }
        
        // Reject other errors
        return Promise.reject(error);
      }
    );
    
    // Cleanup interceptors on unmounted or baseApi change
    return () => {
      axiosInstance.interceptors.request.eject(requestInterceptor);
      axiosInstance.interceptors.response.eject(responseInterceptor);
    };
  }, [baseApi, clearAuthData, refreshTokenService]);
}
