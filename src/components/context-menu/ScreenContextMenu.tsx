// src/components/context-menu/ScreenContextMenu.tsx
"use client";

import React, { ReactNode } from "react";
import {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSub,
  ContextMenuSubTrigger,
  ContextMenuSubContent,
} from "@/components/ui/context-menu";
import {
  Eye,
  List,
  Calendar,
  SortAsc,
  FolderPlus,
  FilePlus,
  Layers,
  Grid,
  Rows,
  Type,
  FileText,
  HardDrive,
} from "lucide-react";

export interface ScreenContextMenuProps {
  children: ReactNode;
  onViewChange: (view: "large" | "medium" | "small" | "list") => void;
  onSortChange: (
    field: "name" | "date" | "type" | "size",
    order: "asc" | "desc"
  ) => void;
  onNew: (type: "folder" | "file" | "batch") => void;
}

export default function ScreenContextMenu({
  children,
  onViewChange,
  onSortChange,
  onNew,
}: ScreenContextMenuProps) {
  return (
    <ContextMenu>
      <ContextMenuTrigger>{children}</ContextMenuTrigger>

      <ContextMenuContent className="w-44 rounded-lg shadow-lg">
        {/* View submenu */}
        <ContextMenuSub>
          <ContextMenuSubTrigger>
            <Eye className="w-4 h-4 mr-2 text-blue-500" /> View
          </ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuItem onClick={() => onViewChange("large")}>
              <Grid className="w-4 h-4 mr-2 text-blue-500" /> Large icons
            </ContextMenuItem>
            <ContextMenuItem onClick={() => onViewChange("medium")}>
              <Rows className="w-4 h-4 mr-2 text-green-500" /> Medium icons
            </ContextMenuItem>
            <ContextMenuItem onClick={() => onViewChange("small")}>
              <Rows className="w-4 h-4 mr-2 text-yellow-500" /> Small icons
            </ContextMenuItem>
            <ContextMenuItem onClick={() => onViewChange("list")}>
              <List className="w-4 h-4 mr-2 text-purple-500" /> List
            </ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>

        {/* Sort by submenu */}
        <ContextMenuSub>
          <ContextMenuSubTrigger>
            <SortAsc className="w-4 h-4 mr-2 text-indigo-500" /> Sort by
          </ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuItem onClick={() => onSortChange("name", "asc")}>
              <Type className="w-4 h-4 mr-2 text-blue-500" /> Name (A–Z)
            </ContextMenuItem>
            <ContextMenuItem onClick={() => onSortChange("name", "desc")}>
              <Type className="w-4 h-4 mr-2 text-red-500" /> Name (Z–A)
            </ContextMenuItem>
            <ContextMenuItem onClick={() => onSortChange("date", "asc")}>
              <Calendar className="w-4 h-4 mr-2 text-green-500" /> Date (Oldest)
            </ContextMenuItem>
            <ContextMenuItem onClick={() => onSortChange("date", "desc")}>
              <Calendar className="w-4 h-4 mr-2 text-orange-500" /> Date (Newest)
            </ContextMenuItem>
            <ContextMenuItem onClick={() => onSortChange("type", "asc")}>
              <FileText className="w-4 h-4 mr-2 text-purple-500" /> Type (A–Z)
            </ContextMenuItem>
            <ContextMenuItem onClick={() => onSortChange("type", "desc")}>
              <FileText className="w-4 h-4 mr-2 text-pink-500" /> Type (Z–A)
            </ContextMenuItem>
            <ContextMenuItem onClick={() => onSortChange("size", "asc")}>
              <HardDrive className="w-4 h-4 mr-2 text-teal-500" /> Size (Smallest)
            </ContextMenuItem>
            <ContextMenuItem onClick={() => onSortChange("size", "desc")}>
              <HardDrive className="w-4 h-4 mr-2 text-gray-500" /> Size (Largest)
            </ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>

        {/* New submenu */}
        <ContextMenuSub>
          <ContextMenuSubTrigger>
            <FilePlus className="w-4 h-4 mr-2 text-green-600" /> New
          </ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuItem onClick={() => onNew("folder")}>
              <FolderPlus className="w-4 h-4 mr-2 text-blue-600" /> Folder
            </ContextMenuItem>
            <ContextMenuItem onClick={() => onNew("file")}>
              <FilePlus className="w-4 h-4 mr-2 text-purple-600" /> File
            </ContextMenuItem>
            <ContextMenuItem onClick={() => onNew("batch")}>
              <Layers className="w-4 h-4 mr-2 text-orange-600" /> Batch
            </ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>
      </ContextMenuContent>
    </ContextMenu>
  );
}
