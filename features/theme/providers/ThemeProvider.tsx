"use client";

import React, { useState, useEffect } from "react";
import { ThemeContext, ThemeMode } from "@/features/theme/context/ThemeContext";

function getSystemTheme(): "light" | "dark" {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>("system");
  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">("light");
  
  // Load saved preference
  useEffect(() => {
    const stored = localStorage.getItem("data-bs-theme") as ThemeMode | null;
    setTheme(stored ?? "system");
  }, []);
  
  // Recalculate resolved theme when theme changes
  useEffect(() => {
    if (theme === "system") {
      setResolvedTheme(getSystemTheme());
    } else {
      setResolvedTheme(theme);
    }
    localStorage.setItem("data-bs-theme", theme);
  }, [theme]);
  
  // Watch for system changes if "system" is selected
  useEffect(() => {
    if (theme !== "system") return;
    
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => setResolvedTheme(media.matches ? "dark" : "light");
    
    handler(); // set immediately
    media.addEventListener("change", handler);
    return () => media.removeEventListener("change", handler);
  }, [theme]);
  
  // Always apply resolved theme to DOM
  useEffect(() => {
    document.documentElement.setAttribute("data-bs-theme", resolvedTheme);
  }, [resolvedTheme]);
  
  const changeTheme = (t: ThemeMode) => setTheme(t);
  
  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, changeTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
