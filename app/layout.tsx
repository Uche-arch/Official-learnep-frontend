import React from "react";
import Script from "next/script";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { AuthProvider } from "@/features/auth/providers/AuthProvider";
import { getBaseApiSSR } from "@/features/auth/lib/getBaseApiSSR";
import { ApiProvider } from "@/features/auth/providers/ApiProvider";
import { AxiosSetupProvider} from "@/features/auth/providers/AxiosSetupProvider";
import { QueryClientProviderWrapper } from "@/app/providers/QueryClientProviderWrapper";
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
  const cookieStore = await cookies();
  const token =  cookieStore.get("access")?.value ?? null;
  
  const baseApi = await getBaseApiSSR();
  
  return (
    <html lang="en" data-bs-theme="light">
      <body>
        <div id="root">
          <QueryClientProviderWrapper>
            <AuthProvider token={token}>
              <ApiProvider initialBaseApi={baseApi}>
                <AxiosSetupProvider>
                  {children}
                </AxiosSetupProvider>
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
