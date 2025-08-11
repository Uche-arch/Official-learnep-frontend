"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { AuthError, signInService } from "@/features/auth/services/authServices";
import useAuthData from "@/hooks/useAuthData";
import { ROUTES } from "@/lib/constants/routes";

// Define the structure of the login payload
type SignInPayload = {
    username: string; // this could be username or email
    password: string;
};

const useSignIn = () => {
    const router = useRouter();
    const [message, setMessage] = useState<string | null>(null);

    const { setIsAuth, clearAuthData } = useAuthData();

    // Handle error messages
    const showErrorMessage = useCallback((error: unknown) => {
        if (error instanceof AuthError) {
            const errorMessage = error.responseData?.message || "Unsuccessful login";
            console.error("Login failed:", error.message);
            setMessage(errorMessage);
        } else {
            console.error("An unexpected error occurred:", error);
            setMessage("An unexpected error occurred. Please try again.");
        }

        setTimeout(() => setMessage(null), 3000);
    }, []);

    // Handle sign in
    const signIn = useCallback(
        async ({ username, password }: SignInPayload) => {
            try {
                const response = await signInService({ username, password }); // username or email

                if (response.status === 200) {
                    setIsAuth(true);
                    router.push(ROUTES.DASHBOARD.HOME);
                }

                console.log(response.data.message);
            } catch (error) {
                showErrorMessage(error);
                clearAuthData();
            }
        },
        [clearAuthData, router, setIsAuth, showErrorMessage]
    );

    return { signIn, message };
};

export default useSignIn;