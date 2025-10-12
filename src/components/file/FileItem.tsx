"use client";

import { useState } from "react";
import FileIcon from "./FileIcons";
import FileContextMenu from "@/components/context-menu/FileContextMenu";
import FolderContextMenu from "@/components/context-menu/FolderContextMenu";

export interface FileItemData {
  id: string;
  name: string;
  type: "FILE" | "FOLDER";
  extension?: string;
  size?: number;
  tags?: string[];
  icon?: string;
}

interface FileItemProps {
  item: FileItemData;
  viewMode: "large" | "medium" | "small" | "list";
  selected: boolean;
  onClick: (id: string, e: React.MouseEvent) => void;
  onDoubleClick: (id: string) => void;
  showTagsOnHover?: boolean;
}

export default function FileItem({
  item,
  viewMode,
  selected,
  onClick,
  onDoubleClick,
  showTagsOnHover = false,
}: FileItemProps) {
  const [hover, setHover] = useState(false);

  const iconClass =
    viewMode === "large"
      ? "w-32 h-32"
      : viewMode === "medium"
      ? "w-20 h-20"
      : viewMode === "small"
      ? "w-12 h-12"
      : "w-6 h-6";

  const emitAction = (action: string) => {
    window.dispatchEvent(
      new CustomEvent("explorer-context-action", {
        detail: { action, id: item.id, name: item.name, type: item.type },
      })
    );
  };

  const handleOpen = () => onDoubleClick(item.id);

  const node = (
    <div
      className={`
        flex flex-col items-center justify-center cursor-pointer select-none
        relative rounded-lg p-2 transition
        ${hover || selected ? "bg-blue-100 dark:bg-blue-900" : ""}
        ${viewMode === "list" ? "flex-row space-x-3 items-center" : ""}
      `}
      onClick={(e) => onClick(item.id, e)}
      onDoubleClick={() => onDoubleClick(item.id)}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <FileIcon
        type={item.type === "FILE" ? "file" : "folder"}
        extension={item.extension}
        folderIcon={item.icon}
        className={iconClass}
      />

      <p
        className={`truncate ${
          viewMode === "list" ? "flex-1 text-left" : "mt-2 w-28 text-center"
        }`}
      >
        {item.name}
      </p>

      {showTagsOnHover && hover && (item.tags?.length ?? 0) > 0 && (
        <div className="flex gap-1 mt-1">
          {(item.tags ?? []).map((t) => (
            <span
              key={t}
              className="text-xs px-1 py-0.5 rounded bg-gray-300 dark:bg-gray-700"
            >
              {t}
            </span>
          ))}
        </div>
      )}
    </div>
  );

  return item.type === "FILE" ? (
    <FileContextMenu
      onOpen={handleOpen}
      onOpenNewTab={() => emitAction("open-new-tab")}
      onOpenSplit={() => emitAction("open-split")}
      onCut={() => emitAction("cut")}
      onCopy={() => emitAction("copy")}
      onPaste={() => emitAction("paste")}
      onDelete={() => emitAction("delete")}
      onRename={() => emitAction("rename")}
      onProperties={() => emitAction("properties")}
    >
      {node}
    </FileContextMenu>
  ) : (
    <FolderContextMenu
      onOpen={handleOpen}
      onOpenNewTab={() => emitAction("open-new-tab")}
      onOpenSplit={() => emitAction("open-split")}
      onCut={() => emitAction("cut")}
      onCopy={() => emitAction("copy")}
      onPaste={() => emitAction("paste")}
      onDelete={() => emitAction("delete")}
      onRename={() => emitAction("rename")}
      onProperties={() => emitAction("properties")}
    >
      {node}
    </FolderContextMenu>
  );
}
