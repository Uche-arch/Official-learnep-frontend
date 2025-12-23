"use client";

import React, { useState, useEffect, useCallback } from "react";
import { ThemeContext, ThemeMode } from "@/features/theme/context/ThemeContext";

export function ThemeProvider({
  serverTheme,
  children,
}: {
  serverTheme: "light" | "dark";
  children: React.ReactNode;
}) {
  const [theme, setTheme] = useState<ThemeMode>(serverTheme); // user preference
  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">(serverTheme); // applied theme
// Recalculate resolved theme whenever a user selects system
  useEffect(() => {
    const applyTheme = () => {
      if (theme === "system") {
        const isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        setResolvedTheme(isDark ? "dark" : "light");
      } else {
        setResolvedTheme(theme);
      }
    };
    
    applyTheme(); // immediately apply
    
    // Watch for system changes
    if (theme === "system") {
      const media = window.matchMedia("(prefers-color-scheme: dark)");
      const handler = () => setResolvedTheme(media.matches ? "dark" : "light");
      media.addEventListener("change", handler);
      return () => media.removeEventListener("change", handler);
    }
  }, [theme]);
  
  // Apply theme to DOM and cookie
  useEffect(() => {
    document.documentElement.setAttribute("data-bs-theme", resolvedTheme);
    document.cookie = `theme=${theme}; path=/; max-age=${60 * 60 * 24 * 365}`;
  }, [resolvedTheme, theme]);
  
  const changeTheme = useCallback((t: ThemeMode) => setTheme(t), []);
  
  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, changeTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
