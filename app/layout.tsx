import React from "react";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ToastifyContainer } from "@/lib/managers/toastManager";
import { AuthProvider } from "@/features/auth/providers/AuthProvider";
import { ThemeProvider } from "@/features/theme/providers/ThemeProvider";
import { CleanInjectedAttributes } from "@/app/cleanInjectedAttributes";
import { QueryClientProviderWrapper } from "@/app/providers/QueryClientProviderWrapper";
import "bootstrap/dist/css/bootstrap.min.css";
import '@/styles/plugins/global/plugins.bundle.css';
import '@/styles/css/style.bundle.css';
import '@/styles/plugins/custom/prismjs/prismjs.bundle.css';
import "./globals.css";

export const metadata: Metadata = {
  title: "Learnep LMS",
  description: "",
};

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "optional",
});

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-bs-theme="light" className={inter.className}>
      <head>
        <title>Learnep LMS</title>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function() {
              let theme = localStorage.getItem("data-bs-theme") || "light";
              if (theme === "system") {
                theme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
              }
              document.documentElement.setAttribute("data-bs-theme", theme);
            })();`,
          }}
        />
      </head>
      
      <body suppressHydrationWarning>
        <div id="root">
          <QueryClientProviderWrapper>
            <AuthProvider>
              <ThemeProvider>
                <CleanInjectedAttributes />
                {children}
                <ToastifyContainer />
              </ThemeProvider>
            </AuthProvider>
          </QueryClientProviderWrapper>
        </div>
      </body>
    </html>
  );
};
