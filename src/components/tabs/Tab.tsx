"use client";

import { X } from "lucide-react";
import { Home } from "lucide-react";
import { useTabs } from "./TabsContext";

interface TabProps {
  id: string;
  title: string;
  active: boolean;
  icon: React.ReactNode;
  onClick: () => void;
}

export default function Tab({ id, title, active, icon, onClick }: TabProps) {
  const { closeTab } = useTabs();
  return (
    <div
      className={["group inline-flex items-center h-9 px-3 min-w-[180px] max-w-[240px] select-none cursor-pointer",
        "whitespace-nowrap",
        active
          ? "bg-card text-foreground border border-b-background -mb-px rounded-t-md shadow-sm"
          : "text-muted-foreground hover:text-foreground hover:bg-muted/40 border border-transparent",
      ].join(" ")}
      onClick={onClick}
    >
      {title === "Home" ? (
        <span className="mr-2 flex-shrink-0">
          <Home className="w-4 h-4" style={{ color: '#2563eb' }} />
        </span>
      ) : (
        <span className="mr-2 flex-shrink-0">{icon}</span>
      )}
      <span className="truncate flex-1">{title}</span>

      <button
        onClick={(e) => {
          e.stopPropagation();
          closeTab(id);
        }}
        className="ml-2 p-1 rounded hover:bg-red-500 hover:text-white transition-colors"
        aria-label="Close tab"
        title="Close"
      >
        <X size={14} />
      </button>
    </div>
  );
}
