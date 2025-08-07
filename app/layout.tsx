import React from "react";
import type { Metadata } from "next";
import Script from "next/script";
import "bootstrap/dist/css/bootstrap.min.css";
// import "react-toastify/dist/ReactToastify.css";
import '@/styles/plugins/global/plugins.bundle.css';
import '@/styles/css/style.bundle.css';
import '@/styles/plugins/custom/prismjs/prismjs.bundle.css';
import "./globals.css";

export const metadata: Metadata = {
  title: "Learnep",
  description: "Bootstrap integrated in Next.js with typed JS",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
      <html lang="en" data-bs-theme="light">
          <body>
            <div id="root">
                {children}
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
}
