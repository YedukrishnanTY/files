"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { useNavigation } from "@/context/NavigationContext";
import { useFileSystem } from "@/context/FileSystemContext";

export interface TabData {
  id: string;
  title: string;
  icon: "home" | "folder";
  folderId: string | null;
}

interface TabsContextProps {
  tabs: TabData[];
  activeTab: string;
  splitView: { left: string | null; right: string | null; active: 'left' | 'right' } | null;
  setActiveTab: (id: string) => void;
  addTab: () => void;
  duplicateTab: (id: string) => void;
  closeTab: (id: string) => void;
  openSplitView: (leftFolderId: string | null, rightFolderId: string | null) => void;
  closeSplitView: () => void;
  setTabFolder: (tabId: string, folderId: string | null) => void;
  setSplitViewActive: (side: 'left' | 'right') => void;
  reorderTabs: (fromId: string, toId: string) => void;
}

const TabsContext = createContext<TabsContextProps | undefined>(undefined);

export function TabsProvider({ children }: { children: ReactNode }) {
  const { currentFolder } = useNavigation();
  const { items } = useFileSystem();

  const [tabs, setTabs] = useState<TabData[]>([
    { id: "home-1", title: "Home", icon: "home", folderId: null },
  ]);
  const [activeTab, setActiveTab] = useState("home-1");

  const [splitView, setSplitView] = useState<{ left: string | null; right: string | null; active: 'left' | 'right' } | null>(null);

  // Update tab title & icon when its folderId changes
  useEffect(() => {
    setTabs((prev) => {
      let changed = false;
      const updated = prev.map((tab) => {
        const folder = items.find((i) => i.id === tab.folderId);
        const icon: "home" | "folder" = tab.folderId ? "folder" : "home";
        const title = tab.folderId ? folder?.name || "Folder" : "Home";
        if (tab.icon !== icon || tab.title !== title) changed = true;
        return { ...tab, icon, title };
      });
      return changed ? updated : prev;
    });
  }, [items, tabs]);

  // Sync active tab's folderId with currentFolder from NavigationContext
  useEffect(() => {
    setTabs((prev) => {
      return prev.map((tab) => {
        if (tab.id === activeTab) {
          return { ...tab, folderId: currentFolder };
        }
        return tab;
      });
    });
  }, [currentFolder, activeTab]);

  const addTab = () => {
    const id = `tab-${Date.now()}`;
    setTabs((prev) => [...prev, { id, title: "Home", icon: "home", folderId: null }]);
    setActiveTab(id);
    setSplitView(null); // Ensure split view is closed when a new tab is created
  };

  const duplicateTab = (id: string) => {
    const original = tabs.find((t) => t.id === id);
    if (!original) return;
    const newId = `tab-${Date.now()}`;
    const copy: TabData = { ...original, id: newId };
    setTabs((prev) => [...prev, copy]);
    setActiveTab(newId);
  };

  const closeTab = (id: string) => {
    if (tabs.length === 1) return;
    setTabs((prev) => prev.filter((t) => t.id !== id));
    if (activeTab === id) {
      const remaining = tabs.filter((t) => t.id !== id);
      setActiveTab(remaining[0].id);
    }
  };

  const openSplitView = (leftFolderId: string | null, rightFolderId: string | null) => {
    setSplitView({ left: leftFolderId, right: rightFolderId, active: 'left' });
  };

  const closeSplitView = () => {
    setSplitView(null);
  };

  const setSplitViewActive = (side: 'left' | 'right') => {
    setSplitView((prev) => prev ? { ...prev, active: side } : prev);
  };

  const setTabFolder = (tabId: string, folderId: string | null) => {
    setTabs((prev) =>
      prev.map((tab) =>
        tab.id === tabId ? { ...tab, folderId } : tab
      )
    );
  };

  const reorderTabs = (fromId: string, toId: string) => {
    setTabs((prev) => {
      const fromIdx = prev.findIndex((t) => t.id === fromId);
      const toIdx = prev.findIndex((t) => t.id === toId);
      if (fromIdx === -1 || toIdx === -1) return prev;
      const updated = [...prev];
      const [moved] = updated.splice(fromIdx, 1);
      updated.splice(toIdx, 0, moved);
      return updated;
    });
  };

  return (
    <TabsContext.Provider
      value={{
        tabs,
        activeTab,
        splitView,
        setActiveTab,
        addTab,
        duplicateTab,
        closeTab,
        openSplitView,
        closeSplitView,
        setTabFolder,
        setSplitViewActive,
        reorderTabs,
      }}
    >
      {children}
    </TabsContext.Provider>
  );
}

export function useTabs() {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error("useTabs must be used within TabsProvider");
  return ctx;
}
