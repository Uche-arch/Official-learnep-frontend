import axios from "axios";

/**
 * Create a reusable Axios instance.
 */
export const axiosInstance = axios.create({
  timeout: 10000,
  withCredentials: true,
  // baseURL depends on runtime environment
});
