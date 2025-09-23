import React from "react";
import Script from "next/script";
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
    <html lang="en" className={inter.className}>
      <head>
        <title>Learnep LMS</title>
        <noscript>
          <style>
            {`
              html[data-bs-theme="system"] {
                /* Default to system preference in CSS using media query */
                color-scheme: light dark;
              }
              html[data-bs-theme="light"] {
                color-scheme: light;
              }
              html[data-bs-theme="dark"] {
                color-scheme: dark;
              }
            `}
          </style>
        </noscript>
        <Script id="set-theme" strategy="beforeInteractive">
          {`
            (function() {
              try {
                var mode = localStorage.getItem("data-bs-theme") || "light";
                if (mode === "system") {
                  var dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
                  mode = dark ? "dark" : "light";
                }
                document.documentElement.setAttribute("data-bs-theme", mode);
              } catch (e) {
                document.documentElement.setAttribute("data-bs-theme", "light");
              }
            })();
          `}
        </Script>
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
