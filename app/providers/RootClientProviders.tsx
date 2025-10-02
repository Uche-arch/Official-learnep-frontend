"use client";

import { ReactNode } from "react";
import { DataProvider } from "@/features/data/providers/DataProvider";
import { AuthProvider } from "@/features/auth/providers/AuthProvider";
import { ThemeProvider } from "@/features/theme/providers/ThemeProvider";
import { ToastifyContainer } from "@/lib/managers/toastManager";
import { CleanInjectedAttributes } from "@/app/cleanInjectedAttributes";

export default function RootClientProviders({
  children,
  serverTheme,
}: {
  children: ReactNode;
  serverTheme: "light" | "dark";
}) {
  return (
    <AuthProvider>
      <DataProvider>
        <ThemeProvider serverTheme={serverTheme}>
          <CleanInjectedAttributes />
          {children}
          <ToastifyContainer />
        </ThemeProvider>
      </DataProvider>
    </AuthProvider>
  );
}
