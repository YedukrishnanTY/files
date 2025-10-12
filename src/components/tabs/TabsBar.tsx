"use client";

import { Plus, Home, Folder } from "lucide-react";
import { useTabs } from "./TabsContext";
import Tab from "./Tab";
import {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
} from "@/components/ui/context-menu";
import React from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  useSortable,
  horizontalListSortingStrategy,
} from "@dnd-kit/sortable";
import MainContent from "@/components/MainContent";
import SplitView from "./SplitView";

export default function TabsBar() {
  const {
    tabs,
    activeTab,
    setActiveTab,
    addTab,
    duplicateTab,
    openSplitView,
    splitView,
    reorderTabs,
  } = useTabs();

  // No need for menuOpen or triggerRef with ContextMenu

  // dnd-kit sensors
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  function handleDragEnd(event: any) {
    const { active, over } = event;
    if (active.id !== over?.id) {
      const oldIndex = tabs.findIndex((tab) => tab.id === active.id);
      const newIndex = tabs.findIndex((tab) => tab.id === over.id);
      if (oldIndex !== -1 && newIndex !== -1) {
        // Move tab in context
        reorderTabs(active.id, over.id);
      }
    }
  }

  function SortableTab({ tab, activeTab, setActiveTab }: any) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: tab.id });
    return (
      <div
        ref={setNodeRef}
        {...attributes}
        {...listeners}
        style={{
          transform: transform ? `translate3d(${transform.x}px,0,0)` : undefined,
          transition: !isDragging ? (transition || 'transform 0.4s cubic-bezier(.4,0,.2,1)') : undefined,
          opacity: isDragging ? 0.5 : 1,
          cursor: isDragging ? 'grabbing' : 'pointer',
        }}
      >
        <Tab
          id={tab.id}
          active={activeTab === tab.id}
          title={tab.title}
          icon={tab.icon === "home" ? <Home className="w-4 h-4" style={{ color: '#2563eb' }} /> : <Folder className="w-4 h-4" style={{ color: '#2563eb' }} />}
          onClick={() => setActiveTab(tab.id)}
        />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1 px-2 bg-background border-b border-border">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={tabs.map(tab => tab.id)} strategy={horizontalListSortingStrategy}>
          <div className="inline-flex" style={{ position: 'relative' }}>
            {tabs.map((tab) => (
              <SortableTab key={tab.id} tab={tab} activeTab={activeTab} setActiveTab={setActiveTab} />
            ))}
          </div>
        </SortableContext>
      </DndContext>
      <ContextMenu>
        <ContextMenuTrigger asChild>
          <button
            onClick={() => addTab()}
            className="ml-1 h-9 w-9 inline-flex items-center justify-center rounded hover:bg-muted/40"
            title="New tab (Home)"
            aria-label="New tab"
          >
            <Plus className="w-4 h-4" />
          </button>
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem onClick={() => duplicateTab(activeTab)}>
            Duplicate Tab
          </ContextMenuItem>
          <ContextMenuItem onClick={() => {
            const tab = tabs.find(t => t.id === activeTab);
            openSplitView(tab?.folderId ?? null, null);
          }}>
            New Tab Split View
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    </div>
  );
}
