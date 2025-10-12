"use client";

import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Home, RefreshCw } from "lucide-react";
import Breadcrumbs from "./Breadcrumbs";
import SearchBar from "./SearchBar";
import { useNavigation } from "@/context/NavigationContext";
import { useTabs } from "@/components/tabs/TabsContext";

export default function NavigationBar() {
  const {
    goBack,
    goForward,
    goHome,
    refresh,
    canGoBack,
    canGoForward,
    currentFolder,
  } = useNavigation();
  const { activeTab, setTabFolder } = useTabs();

  return (
    <div className="flex items-center justify-between px-2 py-1 border-b bg-background">
      {/* Left side controls */}
      <div className="flex items-center space-x-1">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => { goBack(); setTabFolder(activeTab, currentFolder); }}
          disabled={!canGoBack}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => { goForward(); setTabFolder(activeTab, currentFolder); }}
          disabled={!canGoForward}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={refresh}>
          <RefreshCw className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => { goHome(); setTabFolder(activeTab, null); }}
        >
          <Home className="h-4 w-4" />
        </Button>
      </div>

      {/* Center breadcrumbs */}
      <div className="flex-1 flex justify-center">
        <Breadcrumbs />
      </div>

      {/* Right side search */}
      <div className="w-64">
        <SearchBar />
      </div>
    </div>
  );
}
