// src/components/context-menu/FolderContextMenu.tsx
"use client";

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
  ContextMenuSeparator,
} from "@/components/ui/context-menu";
import { ReactNode } from "react";
import {
  FolderOpen,
  PlusSquare,
  Split,
  Scissors,
  Copy,
  Clipboard,
  Trash2,
  Edit3,
  Info,
} from "lucide-react";

interface FolderContextMenuProps {
  children: ReactNode;
  onOpen: () => void;
  onOpenNewTab: () => void;
  onOpenSplit: () => void;
  onCut: () => void;
  onCopy: () => void;
  onPaste: () => void;
  onDelete: () => void;
  onRename: () => void;
  onProperties: () => void; // 🔹 opens PropertiesModal
}

export default function FolderContextMenu({
  children,
  onOpen,
  onOpenNewTab,
  onOpenSplit,
  onCut,
  onCopy,
  onPaste,
  onDelete,
  onRename,
  onProperties,
}: FolderContextMenuProps) {
  return (
    <ContextMenu>
      <ContextMenuTrigger>{children}</ContextMenuTrigger>
      <ContextMenuContent className="rounded-lg shadow-lg w-56">
        <ContextMenuItem onClick={onOpen}>
          <FolderOpen className="w-4 h-4 mr-2 text-blue-600" />
          Open
        </ContextMenuItem>
        <ContextMenuItem onClick={onOpenNewTab}>
          <PlusSquare className="w-4 h-4 mr-2 text-green-600" />
          Open in New Tab
        </ContextMenuItem>
        <ContextMenuItem onClick={onOpenSplit}>
          <Split className="w-4 h-4 mr-2 text-purple-600" />
          Open in Split View
        </ContextMenuItem>

        <ContextMenuSeparator />

        <ContextMenuItem onClick={onCut}>
          <Scissors className="w-4 h-4 mr-2 text-orange-500" />
          Cut
        </ContextMenuItem>
        <ContextMenuItem onClick={onCopy}>
          <Copy className="w-4 h-4 mr-2 text-blue-500" />
          Copy
        </ContextMenuItem>
        <ContextMenuItem onClick={onPaste}>
          <Clipboard className="w-4 h-4 mr-2 text-green-500" />
          Paste
        </ContextMenuItem>

        <ContextMenuSeparator />

        <ContextMenuItem onClick={onDelete}>
          <Trash2 className="w-4 h-4 mr-2 text-red-600" />
          Delete
        </ContextMenuItem>
        <ContextMenuItem onClick={onRename}>
          <Edit3 className="w-4 h-4 mr-2 text-yellow-600" />
          Rename
        </ContextMenuItem>

        <ContextMenuSeparator />

        <ContextMenuItem onClick={onProperties}>
          <Info className="w-4 h-4 mr-2 text-indigo-600" />
          Properties
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
