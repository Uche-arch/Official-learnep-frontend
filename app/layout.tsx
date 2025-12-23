import React from "react";
import localFont from "next/font/local";
import { cookies } from "next/headers";
import type { Metadata } from "next";
import { QueryClientProviderWrapper } from "@/app/providers/QueryClientProviderWrapper";
import RootClientProviders from "@/app/providers/RootClientProviders";
import "bootstrap/dist/css/bootstrap.min.css";
import '@/styles/plugins/global/plugins.bundle.css';
import '@/styles/css/style.bundle.css';
import '@/styles/plugins/custom/prismjs/prismjs.bundle.css';
import "./globals.css";

export const metadata: Metadata = {
  title: "Learnep LMS",
  description: "",
};

const inter = localFont({
  src: [
    { path: "./fonts/web/Inter-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/web/Inter-Medium.woff2", weight: "500", style: "normal" },
    { path: "./fonts/web/Inter-SemiBold.woff2", weight: "600", style: "normal" },
    { path: "./fonts/web/Inter-Bold.woff2", weight: "700", style: "normal" },
  ],
  display: "optional",
});

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Read cookie if present
  const themeCookie = (await cookies()).get("theme")?.value;
  
  // initial theme for server-rendered HTML
  const initialTheme: "light" | "dark" =
    themeCookie === "light" || themeCookie === "dark"
      ? themeCookie
      : "light";
  
  const runtimeConfig = {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    NEXT_PUBLIC_HOST_NAME: process.env.NEXT_PUBLIC_HOST_NAME,
    NEXT_PUBLIC_API_MOCK: process.env.NEXT_PUBLIC_API_MOCK,
    NEXT_PUBLIC_API_MOCK_URL: process.env.NEXT_PUBLIC_API_MOCK_URL,
  };
  
  return (
    <html lang="en" className={inter.className} data-bs-theme={initialTheme}>
      <head>
        <title>Learnep LMS</title>
        <script
          dangerouslySetInnerHTML={{
            __html: `window.__ENV = ${JSON.stringify(runtimeConfig)};`,
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  const cookie = document.cookie.match(/theme=([^;]+)/)?.[1];
                  if (!cookie || cookie === 'system') {
                    const dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                    document.documentElement.setAttribute('data-bs-theme', dark ? 'dark' : 'light');
                  }
                } catch(e) {}
              })();
            `,
          }}
        />
      </head>
      
      <body suppressHydrationWarning>
        <div id="root">
          <QueryClientProviderWrapper>
            <RootClientProviders serverTheme={initialTheme}>
              {children}
            </RootClientProviders>
          </QueryClientProviderWrapper>
        </div>
      </body>
    </html>
  );
};
