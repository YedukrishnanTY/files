// src/components/file/FileGrid.tsx
"use client";

import FileItem, { FileItemData } from "./FileItem";

interface FileGridProps {
  items: FileItemData[];
  viewMode: "large" | "medium" | "small" | "list";
  selected: string[];
  onClick: (id: string, e: React.MouseEvent) => void;
  onDoubleClick: (id: string) => void;
  showTagsOnHover?: boolean; // ✅ new prop
}

export default function FileGrid({
  items,
  viewMode,
  selected,
  onClick,
  onDoubleClick,
  showTagsOnHover = false,
}: FileGridProps) {
  if (viewMode === "list") {
    return (
      <div className="flex flex-col divide-y">
        {items.map((item) => (
          <FileItem
            key={item.id}
            item={item}
            viewMode="list"
            selected={selected.includes(item.id)}
            onClick={onClick}
            onDoubleClick={onDoubleClick}
            showTagsOnHover={showTagsOnHover} // ✅ pass down
          />
        ))}
      </div>
    );
  }

  // Grid mode
  const gridCols =
    viewMode === "large"
      ? "grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8"
      : viewMode === "medium"
      ? "grid-cols-3 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-10"
      : "grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-12";

  return (
    <div className={`grid ${gridCols} gap-4`}>
      {items.map((item) => (
        <FileItem
          key={item.id}
          item={item}
          viewMode={viewMode}
          selected={selected.includes(item.id)}
          onClick={onClick}
          onDoubleClick={onDoubleClick}
          showTagsOnHover={showTagsOnHover} // ✅ pass down
        />
      ))}
    </div>
  );
}
