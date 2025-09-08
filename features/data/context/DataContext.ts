import { createContext } from "react";
import { User } from "@/features/users/lib/types/userTypes";

interface DataContextProps {
  user: User | undefined;
  isFetched: boolean;
}

export const DataContext = createContext<DataContextProps | null>(null);