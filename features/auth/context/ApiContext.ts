import React, { createContext } from "react";

export interface ApiContextProps {
  children: React.ReactNode;
  initialBaseApi: string; // must be provided from server
}

export const ApiContext = createContext<string | null>(null);