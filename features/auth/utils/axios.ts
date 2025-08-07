import { properBaseUrl } from '@/features/auth/utils/baseUrl';
import axios, {
    AxiosError,
    AxiosRequestConfig,
    AxiosResponse,
    InternalAxiosRequestConfig
} from 'axios';

// Define type for the interceptors
interface AxiosInterceptorsType {
    triggerReAuth: () => void;
    clearAuthData: () => void;
    refreshTokenService: () => Promise<AxiosResponse>;
}

// Create an `axios` instance
const axiosInstance = axios.create({
    baseURL: properBaseUrl(),
    timeout: 10000,
    withCredentials: true,
});

// Global variables to handle token refresh state
let isRefreshing = false;
let pendingRequests: (() => void)[] = [];

// Setup function for Axios interceptors
export const setUpAxiosInterceptors = ({
   triggerReAuth,
   refreshTokenService,
   clearAuthData,
}: AxiosInterceptorsType) => {
    // Request interceptor for adding Authorization header
    axiosInstance.interceptors.request.use(
        async (config: InternalAxiosRequestConfig) => {
            const publicEndpoints = [
                'token/',
                'token/refresh/',
                'email-verification/',
            ];

            // Skip adding credentials for public endpoints
            if (publicEndpoints.some((url) => config.url?.includes(url))) {
                return config;
            }

            return config;
        },
        (error: AxiosError) => {
            // Log only the error message
            return Promise.reject(error);
        }
    );

    // Response interceptor for handling token refresh logic
    axiosInstance.interceptors.response.use(
        (response: AxiosResponse) => response,
        async (error: AxiosError) => {
            // Try to resolve the error
            const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

            // Skip retry for auth endpoints
            const authEndpoints = [
                'token/',
                'token/refresh/',
                'token/blacklist/',
                'email-verification/',
            ];

            if (authEndpoints.some((url) => error.config?.url?.includes(url))) {
                return Promise.reject(error);
            }

            // Check if the error is due to an expired token
            // and the request hasn't retried yet.
            // Handle 401 errors and retry logic
            if (error.response?.status === 401 && !originalRequest._retry) {
                originalRequest._retry = true; // Mark the request for retry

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

                    if (response?.status === 200) {
                        const { message } = response.data;

                        console.log(message);

                        // Resolve all pending queued requests
                        pendingRequests.forEach((callback) => callback());
                        pendingRequests = []; // Clear the queue

                        // Retry the original request
                        return axiosInstance(originalRequest);
                    }
                } catch (refreshError) {
                    console.error('Token refresh failed:', refreshError);

                    // Reject all queued requests on refresh failure
                    pendingRequests.forEach((callback) => callback());
                    pendingRequests = [];

                    // Clear all stored authentication data
                    clearAuthData();

                    // Redirect to the login page or preferably show signin modal
                    triggerReAuth();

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
                triggerReAuth();

                // Stop further execution and reject
                return Promise.reject(error);
            }

            // Reject other errors
            return Promise.reject(error);
        }
    );
};

export default axiosInstance;