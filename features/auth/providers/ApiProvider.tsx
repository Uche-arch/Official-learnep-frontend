"use client";

import React, {useEffect, useState} from "react";
import {ApiContext} from "@/features/auth/context/ApiContext";
import {getBaseApiSSR} from "@/features/auth/lib/getBaseApiSSR";

export function ApiProvider({ children }: { children: React.ReactNode }) {
  const [baseUrl, setBaseUrl] = useState<string>("");
  
  useEffect(() => {
    async function detectBaseUrl() {
       // SSR-aware default
      const apiBase = await getBaseApiSSR();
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
