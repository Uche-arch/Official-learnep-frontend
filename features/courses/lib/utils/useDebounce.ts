"use client";

import { useEffect, useRef } from "react";

type Procedure<T extends unknown[]> = (...args: T) => void;

export function useDebounceCallback<T extends unknown[]>(
  callback: Procedure<T>,
  delay: number
): Procedure<T> {
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  
  const debouncedFunction: Procedure<T> = (...args: T) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    timeoutRef.current = setTimeout(() => {
      callback(...args);
    }, delay);
  };
  
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);
  
  return debouncedFunction;
}
