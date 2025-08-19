import { createContext } from 'react';

interface DataContextProps {

}

export const DataContext = createContext<DataContextProps | undefined>(undefined);