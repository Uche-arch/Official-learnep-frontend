"use client";

import { useRouter } from "next/navigation";

export function useAppRouter() {
  const router = useRouter();
  return {
    navigate: (url: string) => router.push(url),
    replace: (url: string) => router.replace(url),
    back: () => router.back(),
  };
}
