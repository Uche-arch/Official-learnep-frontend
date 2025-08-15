import React from "react";
import Script from "next/script";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { setAccessToken } from "@/features/auth/stores/tokenStore";
import { ApiProvider } from "@/features/auth/providers/ApiProvider";
import { AuthProvider } from "@/features/auth/providers/AuthProvider";
import { setSignedViewAsRole } from "@/features/auth/stores/viewAsRoleStore";
import { QueryClientProviderWrapper } from "@/app/providers/QueryClientProviderWrapper";
import { CleanInjectedAttributes } from "@/app/cleanInjectedAttributes";
import "bootstrap/dist/css/bootstrap.min.css";
import "react-toastify/dist/ReactToastify.css";
import '@/styles/plugins/global/plugins.bundle.css';
import '@/styles/css/style.bundle.css';
import '@/styles/plugins/custom/prismjs/prismjs.bundle.css';
import "./globals.css";

export const metadata: Metadata = {
  title: "Learnep",
  description: "",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const hds = await headers();
  
  // Hydrate access token from middleware header
  const initialAccess = hds.get("x-initial-access");
  if (initialAccess) setAccessToken(initialAccess);
  
  // Hydrate initially signed ViewAsRole from middleware header
  const initialSignedViewRole = hds.get("x-initial-role");
  if (initialSignedViewRole) setSignedViewAsRole(initialSignedViewRole);
  
  return (
    <html lang="en" data-bs-theme="light">
      <body suppressHydrationWarning>
        <div id="root">
          <QueryClientProviderWrapper>
            <AuthProvider>
              <ApiProvider>
                <CleanInjectedAttributes />
                {children}
              </ApiProvider>
            </AuthProvider>
          </QueryClientProviderWrapper>
        </div>
        
        <Script id="theme-script" strategy="beforeInteractive">
          {`
            (function() {
              let theme = localStorage.getItem("data-bs-theme") || "light";
              if (theme === "system") {
                theme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
              }
              document.documentElement.setAttribute("data-bs-theme", theme);
            })();
          `}
        </Script>
      </body>
    </html>
  );
};
