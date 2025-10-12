"use client";

import { useState, useRef } from "react";
import { useTabs } from "./TabsContext";
import MainContent from "@/components/MainContent";

export default function SplitView() {
  const { splitView } = useTabs();
  const [dividerX, setDividerX] = useState(50); // % of left width
  const isDragging = useRef(false);
  // Track folderId for each panel
  const [leftFolderId, setLeftFolderId] = useState(splitView?.left ?? "");
  const [rightFolderId, setRightFolderId] = useState(splitView?.right ?? "");

  if (!splitView) return null;

  const handleMouseDown = () => {
    isDragging.current = true;
    document.body.style.cursor = "col-resize";
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging.current) return;
    const newX = (e.clientX / window.innerWidth) * 100;
    setDividerX(Math.min(80, Math.max(20, newX))); // clamp 20%–80%
  };

  const handleMouseUp = () => {
    isDragging.current = false;
    document.body.style.cursor = "default";
  };

  // attach listeners
  if (typeof window !== "undefined") {
    window.onmousemove = handleMouseMove;
    window.onmouseup = handleMouseUp;
  }

  // Navigation callback for MainContent
  const handleNavigateLeft = (folderId: string) => {
    setLeftFolderId(folderId);
  };
  const handleNavigateRight = (folderId: string) => {
    setRightFolderId(folderId);
  };

  return (
    <div className="flex flex-1 overflow-hidden">
      {/* Left Pane */}
      <div style={{ width: `${dividerX}%` }} className="flex-shrink-0 border-r">
        <MainContent active={leftFolderId} />
      </div>

      {/* Divider */}
      <div
        onMouseDown={handleMouseDown}
      />

      {/* Right Pane */}
      <div style={{ width: `${100 - dividerX}%` }} className="flex-shrink-0">
        <MainContent active={rightFolderId} />
      </div>
    </div>
  );
}
