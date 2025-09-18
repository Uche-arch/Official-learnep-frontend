import { createContext } from "react";
import { Group } from "@/features/groups/lib/types/groupTypes";

interface DataContextProps {
  groups: Group[];
}

export const DataContext = createContext<DataContextProps | null>(null);