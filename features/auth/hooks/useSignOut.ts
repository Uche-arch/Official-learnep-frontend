import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/lib/constants/routes";
import { useAuthData } from "@/features/auth/hooks/useAuthData";
import { blacklistService } from "@/features/auth/services/authServices";

export default function useSignOut() {
  const { clearAuthData } = useAuthData();
  const router = useRouter();
  
  return async () => {
    try {
      // Call API service to "blacklist" token
      const response = await blacklistService();
      
      if (response.status === 200) {
        toast.success("Sign out successful.");
      }
      
      // Clean up all local state data in memory
      clearAuthData();
      
      // Clear out anything in local and session storage
      localStorage.clear();
      sessionStorage.clear();
      
      router.push(ROUTES.AUTH.SIGNIN);
    } catch (error) {
      toast.error("Failed to sign out.");
      console.error("Sign out error:", error);
    }
  };
};
