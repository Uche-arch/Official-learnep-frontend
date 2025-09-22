"use client";

import React, { useEffect, useState } from "react";
import type { ToastOptions } from "react-toastify";

let toast: typeof import("react-toastify").toast | null = null;
let ToastContainer: React.ComponentType | null = null;
let cssLoaded = false;
let isLoading = false;

// Load Toastify on demand
async function loadToastify() {
  if (!toast || !ToastContainer) {
    if (isLoading) return;
    isLoading = true;
    const mod = await import("react-toastify");
    toast = mod.toast;
    ToastContainer = mod.ToastContainer;
    isLoading = false;
  }
  
  if (!cssLoaded) {
    await import("react-toastify/dist/ReactToastify.css");
    cssLoaded = true;
  }
}

export async function showToast(message: string, options?: ToastOptions) {
  await loadToastify();
  toast?.(message, options);
}

export function ToastifyContainer() {
  const [Container, setContainer] = useState<React.ComponentType | null>(null);
  
  useEffect(() => {
    loadToastify().then(() => {
      if (ToastContainer) setContainer(() => ToastContainer!);
    });
  }, []);
  
  return Container ? <Container /> : null;
}
