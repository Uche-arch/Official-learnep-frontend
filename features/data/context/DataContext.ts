import { createContext } from "react";
import { User } from "@/features/users/lib/types/userTypes";
import { Group } from "@/features/groups/lib/types/groupTypes";

interface DataContextProps {
  users: User[];
  groups: Group[];
}

export const DataContext = createContext<DataContextProps | null>(null);