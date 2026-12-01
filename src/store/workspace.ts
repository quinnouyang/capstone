import { StateCreator } from "zustand";
import { isDevelopmentModeOn } from "../components/debug/developmentMode";

type State = {
  sidebarOpen: boolean;
  devtoolsOpen: boolean;
};

type Functions = {
  toggleSidebar: () => void;
  toggleDevtools: () => void;
};

export type WorkspaceSlice = State & Functions;

export const createWorkspaceSlice: StateCreator<
  WorkspaceSlice,
  [],
  [],
  WorkspaceSlice
> = (set) => {
  return {
    // Prefer DevTools over Sidebar in dev mode
    sidebarOpen: !isDevelopmentModeOn(),
    devtoolsOpen: isDevelopmentModeOn(),

    toggleSidebar: () => {
      set((state) => ({ sidebarOpen: !state.sidebarOpen }));
    },
    toggleDevtools: () => {
      set((state) => ({ devtoolsOpen: !state.devtoolsOpen }));
    },
  };
};
