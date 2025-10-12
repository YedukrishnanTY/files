"use client";

import { useRef, useLayoutEffect, useState, ReactNode, useEffect } from "react";
import { User } from "next-auth";
import Navbar from "@/components/Navbar";
import TabsBar from "@/components/tabs/TabsBar";
import NavigationBar from "@/components/navigation/NavigationBar";
import Sidebar from "@/components/sidebar/Sidebar";
import MainContent from "@/components/MainContent";
import SplitView from "@/components/tabs/SplitView";

interface ClientLayoutProps {
  children: ReactNode;
  user?: User | null;
}

type Tag = { id: string; name: string; pinned: boolean };

export default function ClientLayout({ children, user }: ClientLayoutProps) {
  const headerRef = useRef<HTMLDivElement>(null);
  const [headerHeight, setHeaderHeight] = useState<number | null>(null);

  // Use activeTab from TabsContext
  const { activeTab, setActiveTab } = require("@/components/tabs/TabsContext").useTabs();

  // 🔹 pinned tags from API
  const [pinnedTags, setPinnedTags] = useState<Tag[]>([]);

  useLayoutEffect(() => {
    if (!headerRef.current) return;
    setHeaderHeight(headerRef.current.offsetHeight);

    const observer = new ResizeObserver(() => {
      if (headerRef.current) {
        setHeaderHeight(headerRef.current.offsetHeight);
      }
    });

    observer.observe(headerRef.current);
    return () => observer.disconnect();
  }, []);

  // 🔹 fetch pinned tags
  useEffect(() => {
    async function loadPinned() {
      const res = await fetch("/api/tags");
      if (res.ok) {
        const data: Tag[] = await res.json();
        setPinnedTags(data.filter((t) => t.pinned).slice(0, 5)); // max 5
      }
    }
    loadPinned();
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <div ref={headerRef}>
        {user && <Navbar user={user} />}
        <TabsBar />
        <NavigationBar />
      </div>

      {/* Sidebar + Main */}
      <div className="flex flex-1">
        {headerHeight !== null && (
          <Sidebar
            headerHeight={headerHeight}
            active={activeTab}
            setActive={setActiveTab}
          />
        )}

        {/* Main content: split view or single tab */}
        {require("@/components/tabs/TabsContext").useTabs().splitView ? (
          <SplitView />
        ) : (
          <MainContent active={activeTab} />
        )}
      </div>
    </div>
  );
}
