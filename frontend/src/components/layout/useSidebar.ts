import { useContext } from "react";
import { SidebarContext, SidebarContextType } from "./SidebarContext";

export const useSidebar = (): SidebarContextType => {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within SidebarProvider");
  }
  return context;
};

