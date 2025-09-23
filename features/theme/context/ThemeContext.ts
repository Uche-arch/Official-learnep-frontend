"use client";

import { createContext } from "react";

export type ThemeMode = "light" | "dark" | "system";

type ThemeContextType = {
  theme: ThemeMode;
  resolvedTheme: "light" | "dark";
  changeTheme: (theme: ThemeMode) => void;
};

export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);
