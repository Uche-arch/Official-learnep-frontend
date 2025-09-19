"use client";

import { useParams } from "next/navigation";

export function useRequiredParams<K extends string>(...keys: K[]): Record<K, string> {
  const params = useParams();
  const result = {} as Record<K, string>;
  
  for (const key of keys) {
    const value = params[key];
    if (!value) {
      throw new Error(`Route param '${key}' is required but was not found.`);
    }
    result[key] = value as string;
  }
  
  return result;
}
