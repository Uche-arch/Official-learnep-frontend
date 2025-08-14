"use client";

import React, { useEffect, useState } from "react";
import { ApiContext } from "@/features/auth/context/ApiContext";
import { getBaseApiCSR } from "@/features/auth/lib/getBaseApiCSR";

export function ApiProvider({ children }: { children: React.ReactNode }) {
  const [baseUrl, setBaseUrl] = useState<string>("");
  
  useEffect(() => {
    async function detectBaseUrl() {
      const apiBase = getBaseApiCSR();
      setBaseUrl(apiBase);
    }
    
    detectBaseUrl().then(r => r);
  }, []);
  
  return (
    <ApiContext.Provider value={baseUrl}>
      {children}
    </ApiContext.Provider>
  );
}
