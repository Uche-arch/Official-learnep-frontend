import axios from "axios";

const axiosInstance = axios.create({
  timeout: 10000,
  withCredentials: true,
  // Do NOT set baseURL here because it depends on runtime environment
});

export default axiosInstance;