import { createContext } from "react";

type MenuContextProps = {
  activeMenu: string | null;
  setActiveMenu: (menu: string | null) => void;
};

export const MenuContext = createContext<MenuContextProps | undefined>(undefined);