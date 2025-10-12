"use client";

import { createContext, useContext, useState, ReactNode } from "react";

interface NavigationContextProps {
  currentFolder: string | null;
  navigateTo: (folderId: string | null) => void;

  goBack: () => void;
  goForward: () => void;
  goHome: () => void;
  refresh: () => void;

  canGoBack: boolean;
  canGoForward: boolean;
  refreshKey: number;

  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

const NavigationContext = createContext<NavigationContextProps | undefined>(
  undefined
);

export function NavigationProvider({ children }: { children: ReactNode }) {
  const [currentFolder, setCurrentFolder] = useState<string | null>(null);
  const [history, setHistory] = useState<(string | null)[]>([]);
  const [forwardHistory, setForwardHistory] = useState<(string | null)[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");

  const navigateTo = (folderId: string | null) => {
    setHistory((prev) => [...prev, currentFolder]); // push current to back history
    setCurrentFolder(folderId);
    setForwardHistory([]); // clear forward stack on new nav
  };

  const goBack = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((prevStack) => prevStack.slice(0, -1));
    setForwardHistory((fwd) => [currentFolder, ...fwd]);
    setCurrentFolder(prev);
  };

  const goForward = () => {
    if (forwardHistory.length === 0) return;
    const next = forwardHistory[0];
    setForwardHistory((fwd) => fwd.slice(1));
    setHistory((prev) => [...prev, currentFolder]);
    setCurrentFolder(next);
  };

  const goHome = () => {
    setHistory((prev) => [...prev, currentFolder]);
    setCurrentFolder(null); // null = home (This PC)
    setForwardHistory([]);
  };

  const refresh = () => {
    setRefreshKey((k) => k + 1);
  };

  return (
    <NavigationContext.Provider
      value={{
        currentFolder,
        navigateTo,
        goBack,
        goForward,
        goHome,
        refresh,
        canGoBack: history.length > 0,
        canGoForward: forwardHistory.length > 0,
        refreshKey,
        searchQuery,
        setSearchQuery,
      }}
    >
      {children}
    </NavigationContext.Provider>
  );
}

export function useNavigation() {
  const ctx = useContext(NavigationContext);
  if (!ctx)
    throw new Error("useNavigation must be used within NavigationProvider");
  return ctx;
}
