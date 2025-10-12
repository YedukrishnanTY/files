"use client";

import { useEffect } from "react";
import { useNavigation } from "@/context/NavigationContext";
import { useTabs } from "@/components/tabs/TabsContext";

// Syncs navigation context with active tab folderId
export default function TabNavigationSync() {
  const { currentFolder } = useNavigation();
  const { activeTab, setTabFolder, tabs } = useTabs();

  useEffect(() => {
    const tab = tabs.find((t) => t.id === activeTab);
    if (activeTab && setTabFolder && tab && tab.folderId !== currentFolder) {
      setTabFolder(activeTab, currentFolder);
    }
  }, [currentFolder, activeTab, setTabFolder, tabs]);

  return null;
}
