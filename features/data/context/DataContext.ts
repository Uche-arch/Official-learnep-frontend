import { createContext } from 'react';
import { User } from "@/features/users/lib/types/userTypes";

interface DataContextProps {
  users: User[];
  user: User | undefined;
}

export const DataContext = createContext<DataContextProps | undefined>(undefined);