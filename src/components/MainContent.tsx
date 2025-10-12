// src/components/MainContent.tsx
"use client";

import { useFileSystem } from "@/context/FileSystemContext";
import { useNavigation } from "@/context/NavigationContext";
import { useTabs } from "@/components/tabs/TabsContext";
import React, { useState, useRef, useEffect } from "react";
import FileGrid from "@/components/file/FileGrid";
import { FileItemData } from "@/components/file/FileItem";
import ScreenContextMenu from "@/components/context-menu/ScreenContextMenu";
import FileContextMenu from "@/components/context-menu/FileContextMenu";
import FolderContextMenu from "@/components/context-menu/FolderContextMenu";
import ModalManager, { ModalType } from "@/components/modals/ModalManager";

interface MainContentProps {
  active: string; // tabId
}

import { useTags } from "@/context/TagsContext";
import SettingsView from "@/components/settings/SettingsView";

export default function MainContent({ active }: MainContentProps) {
  // Listen for custom context menu actions (e.g., properties)
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail.action === "properties" && detail.id) {
        setActiveModal({ type: "properties", itemId: detail.id });
      }
    };
    window.addEventListener("explorer-context-action", handler);
    return () => window.removeEventListener("explorer-context-action", handler);
  }, []);
  const { getChildren, items } = useFileSystem();
  const { currentFolder, navigateTo, goBack } = useNavigation();
  const { tags } = useTags();
  const { tabs, activeTab, splitView, setTabFolder } = useTabs(); // Add setTabFolder
  const [viewMode, setViewMode] = useState<"large" | "medium" | "small" | "list">("large");
  const [sortField, setSortField] = useState<"name" | "date" | "type" | "size">("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [activeModal, setActiveModal] = useState<ModalType | null>(null);
  const [sidebarActive, setSidebarActive] = useState(activeTab); // <-- Add this

  const renderTab = (tabId: string) => {
    // All hooks must be called first, unconditionally
    const [selected, setSelected] = useState<string[]>([]);
    const containerRef = useRef<HTMLDivElement>(null);
    const [focusIndex, setFocusIndex] = useState<number | null>(null);

    // Special case: Recycle Bin tab (must be checked before any file/folder logic)
    if (tabId === "RecycleBin") {
      return <div className="p-6 text-lg font-semibold">Recycle Bin (coming soon)</div>;
    }

    // Prepare variables for explorer tabs
    const tab = tabs.find((t) => t.id === tabId);
    const folderId = tab?.folderId ?? null;
    const children = getChildren(currentFolder);

    // Prepare variables for tag tabs
    const tag = tags.find((t) => t.id === tabId);
    let itemsForGrid: FileItemData[] = [];
    if (tag) {
      // Filter items by tag id
      const taggedItems = items.filter((item: any) => Array.isArray(item.tags) && item.tags.includes(tag.id));
      itemsForGrid = taggedItems.map((item: any) => {
        const isFile = item.type === "FILE";
        const ext = isFile ? (item.name.includes(".") ? item.name.split(".").pop() : undefined) : undefined;
        const icon = (item as any).folderIconUrl ?? undefined;
        const sizeNum =
          typeof (item as any).sizeBytes === "number"
            ? (item as any).sizeBytes
            : typeof (item as any).sizeBytes === "string"
            ? Number((item as any).sizeBytes)
            : undefined;
        return {
          id: item.id,
          name: item.name,
          type: item.type as "FILE" | "FOLDER",
          extension: ext,
          icon,
          size: sizeNum,
        } as FileItemData;
      });
    } else {
      itemsForGrid = children.map((item) => {
        const isFile = item.type === "FILE";
        const ext = isFile ? (item.name.includes(".") ? item.name.split(".").pop() : undefined) : undefined;
        const icon = (item as any).folderIconUrl ?? undefined;
        const sizeNum =
          typeof (item as any).sizeBytes === "number"
            ? (item as any).sizeBytes
            : typeof (item as any).sizeBytes === "string"
            ? Number((item as any).sizeBytes)
            : undefined;
        return {
          id: item.id,
          name: item.name,
          type: item.type as "FILE" | "FOLDER",
          extension: ext,
          icon,
          size: sizeNum,
        } as FileItemData;
      });
    }

    // Keyboard navigation (only for explorer tabs)
    useEffect(() => {
      if (tag) return; // Don't add keyboard nav for tag tabs
      const handleKeyDown = (e: KeyboardEvent) => {
        if (!children.length) return;
        const target = e.target as HTMLElement;
        if (target?.matches && (target.matches("input") || target.matches("textarea") || target.isContentEditable)) return;

        if (e.key === "ArrowRight") {
          e.preventDefault();
          setFocusIndex((i) => {
            const newIndex = i === null ? 0 : Math.min(children.length - 1, i + 1);
            setSelected([children[newIndex].id]);
            return newIndex;
          });
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          setFocusIndex((i) => {
            const newIndex = i === null ? 0 : Math.max(0, i - 1);
            setSelected([children[newIndex].id]);
            return newIndex;
          });
        } else if (e.key === "ArrowDown") {
          e.preventDefault();
          const cols = viewMode === "large" ? 6 : viewMode === "medium" ? 7 : viewMode === "small" ? 8 : 1;
          setFocusIndex((i) => {
            const newIndex = i === null ? 0 : Math.min(children.length - 1, i + cols);
            setSelected([children[newIndex].id]);
            return newIndex;
          });
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          const cols = viewMode === "large" ? 6 : viewMode === "medium" ? 7 : viewMode === "small" ? 8 : 1;
          setFocusIndex((i) => {
            const newIndex = i === null ? 0 : Math.max(0, i - cols);
            setSelected([children[newIndex].id]);
            return newIndex;
          });
        } else if (e.key === "Enter" && focusIndex !== null) {
          e.preventDefault();
          const item = children[focusIndex];
          if (item?.type === "FOLDER") {
            navigateTo(item.id);
            setTabFolder(activeTab, item.id); // Update the tab's folderId
            setSidebarActive(item.id);
            setSelected([]);
            setFocusIndex(null);
          } else {
            alert(`Open file: ${item?.name}`);
          }
        } else if (e.key === "Backspace") {
          e.preventDefault();
          goBack();
          setSelected([]);
          setFocusIndex(null);
        }
      };

      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }, [children, focusIndex, currentFolder, items, navigateTo, goBack, viewMode, tag]);

    // Deselect on background click
    useEffect(() => {
      const handleClick = (e: MouseEvent) => {
        if (containerRef.current && e.target === containerRef.current) {
          setSelected([]);
          setFocusIndex(null);
        }
      };
      if (containerRef.current) {
        containerRef.current.addEventListener("click", handleClick);
        return () => containerRef.current?.removeEventListener("click", handleClick);
      }
    }, []);

    // Handlers for explorer tabs
    const handleClick = (id: string, e: React.MouseEvent) => {
      if (e.ctrlKey) {
        setSelected((prev) => (prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]));
      } else {
        setSelected([id]);
        setFocusIndex(children.findIndex((c) => c.id === id));
      }
    };

    const handleDoubleClick = (id: string) => {
      const item = children.find((i) => i.id === id);
      if (item?.type === "FOLDER") {
        navigateTo(item.id);
        setTabFolder(activeTab, item.id); // Update the tab's folderId
        setSidebarActive(item.id);
        setSelected([]);
        setFocusIndex(null);
      } else {
        alert(`Open file: ${item?.name}`);
      }
    };

    // Settings tab
    if (tabId === "Settings") {
      return <SettingsView />;
    }
    // Tags tab
    if (tabId === "Tags") {
      return <div className="p-6 text-lg font-semibold">Tags (coming soon)</div>;
    }
    // Recycle Bin tab (same style as Tags tab)
    if (tabId === "RecycleBin") {
      return <div className="p-6 text-lg font-semibold">Recycle Bin (coming soon)</div>;
    }
    // Tag-matched tab (no heading)
    if (tag) {
      // Tag view handlers
      const [selectedTag, setSelectedTag] = useState<string[]>([]);
      const [focusTagIndex, setFocusTagIndex] = useState<number | null>(null);

      const handleTagClick = (id: string, e: React.MouseEvent) => {
        setSelectedTag([id]);
        setFocusTagIndex(itemsForGrid.findIndex((c) => c.id === id));
      };

      const handleTagDoubleClick = (id: string) => {
        const item = itemsForGrid.find((i) => i.id === id);
        if (item?.type === "FOLDER") {
          navigateTo(item.id);
          setTabFolder(activeTab, item.id); // Update the tab's folderId
          setSidebarActive(item.id);
          setSelectedTag([]);
          setFocusTagIndex(null);
        } else {
          alert(`Open file: ${item?.name}`);
        }
      };

      useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
          if (!itemsForGrid.length) return;
          if (e.key === "ArrowRight" || e.key === "ArrowDown") {
            setFocusTagIndex((prev) => {
              const next = prev === null ? 0 : Math.min(itemsForGrid.length - 1, prev + 1);
              setSelectedTag([itemsForGrid[next].id]);
              return next;
            });
            e.preventDefault();
          }
          if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
            setFocusTagIndex((prev) => {
              const next = prev === null ? 0 : Math.max(0, prev - 1);
              setSelectedTag([itemsForGrid[next].id]);
              return next;
            });
            e.preventDefault();
          }
          if (e.key === "Enter" && focusTagIndex !== null) {
            const item = itemsForGrid[focusTagIndex];
            if (item?.type === "FOLDER") {
              navigateTo(item.id);
              setTabFolder(activeTab, item.id); // Update the tab's folderId
              setSidebarActive(item.id);
              setSelectedTag([]);
              setFocusTagIndex(null);
            } else {
              alert(`Open file: ${item?.name}`);
            }
            e.preventDefault();
          }
          if (e.key === "Backspace") {
            navigateTo(null);
            setSelectedTag([]);
            setFocusTagIndex(null);
            e.preventDefault();
          }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
      }, [itemsForGrid, focusTagIndex, navigateTo]);

      return (
        <div className="p-4">
          <FileGrid
            items={itemsForGrid}
            viewMode={viewMode}
            selected={selectedTag}
            onClick={handleTagClick}
            onDoubleClick={handleTagDoubleClick}
          />
        </div>
      );
    }

    // Explorer tab
    return (
      <>
        <ScreenContextMenu
          onViewChange={(v) => setViewMode(v)}
          onSortChange={(field, order) => {
            setSortField(field);
            setSortOrder(order);
          }}
          onNew={(type) => {
            if (type === "folder") setActiveModal({ type: "new-folder" });
            if (type === "file") setActiveModal({ type: "new-file" });
            if (type === "batch") setActiveModal({ type: "new-batch" });
          }}
        >
          <div ref={containerRef} className="flex-1 p-4 overflow-auto relative">
            <FileGrid
              items={itemsForGrid}
              viewMode={viewMode}
              selected={selected}
              onClick={handleClick}
              onDoubleClick={handleDoubleClick}
            />
          </div>
        </ScreenContextMenu>

        {/* Modal Manager */}
        <ModalManager activeModal={activeModal} onClose={() => setActiveModal(null)} />
      </>
    );
  };

  if (splitView && splitView.left && splitView.right) {
    return (
      <div className="flex flex-1">
        <div className="flex-1 border-r">{renderTab(splitView.left)}</div>
        <div className="flex-1">{renderTab(splitView.right)}</div>
      </div>
    );
  }

  return renderTab(sidebarActive); // <-- Use sidebarActive for navigation
}
