import axios from "axios";
import { getBaseApiCSR } from "@/features/auth/lib/getBaseApiCSR";

/**
 * Create a reusable Axios instance.
 */
export const axiosInstance = axios.create({
  timeout: 10000,
  withCredentials: true,
  baseURL: getBaseApiCSR(),
});
