"use client";

import { useFileSystem } from "@/context/FileSystemContext";
import { useNavigation } from "@/context/NavigationContext";
import { useState, useRef, useEffect } from "react";

export default function SingleTabContent({ tabId }: { tabId: string }) {
  const { getChildren, items, navigateTo } = useFileSystem();
  const { currentFolder } = useNavigation();

  const children = getChildren(currentFolder);

  const [selected, setSelected] = useState<string[]>([]);
  const [dragging, setDragging] = useState(false);
  const [rect, setRect] = useState<{ x: number; y: number; width: number; height: number } | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const positions = useRef<Record<string, DOMRect>>({});

  // Track arrow key navigation index
  const [focusIndex, setFocusIndex] = useState<number | null>(null);

  const handleClick = (id: string, e: React.MouseEvent) => {
    if (e.ctrlKey) {
      setSelected((prev) =>
        prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
      );
    } else {
      setSelected([id]);
      setFocusIndex(children.findIndex((c) => c.id === id));
    }
  };

  const handleDoubleClick = (id: string) => {
    const item = children.find((i) => i.id === id);
    if (item?.type === "FOLDER") {
      navigateTo(item.id);
      setSelected([]);
      setFocusIndex(null);
    } else {
      alert(`Open file: ${item?.name}`);
    }
  };

  const onMouseDown = (e: React.MouseEvent) => {
    if (e.target !== containerRef.current) return;
    setDragging(true);
    const startX = e.clientX;
    const startY = e.clientY;

    const onMouseMove = (ev: MouseEvent) => {
      const x = Math.min(ev.clientX, startX);
      const y = Math.min(ev.clientY, startY);
      const width = Math.abs(ev.clientX - startX);
      const height = Math.abs(ev.clientY - startY);
      setRect({ x, y, width, height });

      const newSelected: string[] = [];
      for (const [id, box] of Object.entries(positions.current)) {
        const intersects =
          x < box.right &&
          x + width > box.left &&
          y < box.bottom &&
          y + height > box.top;
        if (intersects) newSelected.push(id);
      }
      setSelected(newSelected);
    };

    const onMouseUp = () => {
      setDragging(false);
      setRect(null);
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
    };

    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
  };

  // ✅ Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!children.length) return;

      if (e.key === "ArrowRight") {
        e.preventDefault();
        setFocusIndex((i) => {
          const newIndex = i === null ? 0 : Math.min(children.length - 1, i + 1);
          setSelected([children[newIndex].id]);
          return newIndex;
        });
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setFocusIndex((i) => {
          const newIndex = i === null ? 0 : Math.max(0, i - 1);
          setSelected([children[newIndex].id]);
          return newIndex;
        });
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setFocusIndex((i) => {
          const cols = 6; // match md:grid-cols-6
          const newIndex =
            i === null ? 0 : Math.min(children.length - 1, i + cols);
          setSelected([children[newIndex].id]);
          return newIndex;
        });
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setFocusIndex((i) => {
          const cols = 6;
          const newIndex = i === null ? 0 : Math.max(0, i - cols);
          setSelected([children[newIndex].id]);
          return newIndex;
        });
      }
      if (e.key === "Enter" && focusIndex !== null) {
        e.preventDefault();
        handleDoubleClick(children[focusIndex].id);
      }
      if (e.key === "Backspace" && !document.activeElement?.matches("input, textarea")) {
        e.preventDefault();
        const current = items.find((i) => i.id === currentFolder);
        if (current?.parentId) {
          navigateTo(current.parentId);
        } else {
          navigateTo(null); // back to home
        }
        setSelected([]);
        setFocusIndex(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [children, focusIndex, currentFolder, items, navigateTo]);

  return (
    <div
      ref={containerRef}
      className="flex-1 p-4 overflow-auto relative"
      onMouseDown={onMouseDown}
    >
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-6">
        {children.map((item) => {
          const isSelected = selected.includes(item.id);

          return (
            <div
              key={item.id}
              ref={(el) => {
                if (el) positions.current[item.id] = el.getBoundingClientRect();
              }}
              className={`flex flex-col items-center cursor-pointer select-none relative rounded-lg p-2
                ${isSelected ? "bg-blue-100 dark:bg-blue-900" : "hover:bg-accent"}`}
              onClick={(e) => handleClick(item.id, e)}
              onDoubleClick={() => handleDoubleClick(item.id)}
            >
              <span className="text-7xl">
                {item.type === "FOLDER" ? "📁" : "📄"}
              </span>
              <p className="mt-2 text-sm text-center truncate w-32">{item.name}</p>
              {isSelected && (
                <span className="absolute top-2 left-2 bg-blue-600 text-white text-xs rounded-full px-1">
                  ✓
                </span>
              )}
            </div>
          );
        })}
      </div>

      {dragging && rect && (
        <div
          className="absolute border-2 border-blue-500 bg-blue-500/20 pointer-events-none"
          style={{
            top: rect.y,
            left: rect.x,
            width: rect.width,
            height: rect.height,
          }}
        />
      )}
    </div>
  );
}
