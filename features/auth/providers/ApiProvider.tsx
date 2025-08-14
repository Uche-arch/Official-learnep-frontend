"use client";

import {useEffect, useState} from "react";
import {ApiContext, ApiContextProps} from "@/features/auth/context/ApiContext";
import {getBaseApiCSR} from "@/features/auth/lib/getBaseApiCSR";

export function ApiProvider({ children, initialBaseApi }: ApiContextProps) {
  const [baseUrl, setBaseUrl] = useState<string>(initialBaseApi);
  
  useEffect(() => {
    // In case of hydration mismatch or client-side navigation,
    // update baseUrl with the client-detected URL (if needed)
    const clientBaseUrl = getBaseApiCSR();
    if (clientBaseUrl !== baseUrl) {
      setBaseUrl(clientBaseUrl);
    }
  }, [baseUrl]);
  
  return (
    <ApiContext.Provider value={baseUrl}>
      {children}
    </ApiContext.Provider>
  );
}
