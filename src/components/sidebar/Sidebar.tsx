"use client";

import SidebarItem from "./SidebarItem";
import { useSidebar } from "@/context/SidebarContext";
import { useTags } from "@/context/TagsContext"; // 👈 NEW
import {
  Database,
  Tag,
  Trash2,
  Settings,
  Menu,
} from "lucide-react";

interface SidebarProps {
  headerHeight: number;
  active: string;
  setActive: (label: string) => void;
}

export default function Sidebar({ headerHeight, active, setActive }: SidebarProps) {
  const { isExpanded, toggle } = useSidebar();
  const { tags } = useTags(); // tags now only for current user

  // pinned tags (limit 5)
  const pinnedTags = tags.filter((t) => t.pinned).slice(0, 5);

  // Debug: log iconUrl for each pinned tag
  if (typeof window !== "undefined") {
    console.log("Sidebar pinnedTags iconUrl:", pinnedTags.map(t => ({ name: t.name, iconUrl: t.iconUrl })));
  }

  return (
    <aside
      style={{
        width: isExpanded ? 200 : 60,
        height: `calc(100vh - ${headerHeight}px)`,
      }}
      className="bg-background border-r border-border flex flex-col transition-width duration-300"
    >
      {/* Toggle */}
      <div className="p-2">
        <button
          onClick={toggle}
          className="p-2 rounded-md hover:bg-accent transition-colors w-full flex justify-center"
        >
          <Menu className="w-5 h-5 text-foreground" />
        </button>
      </div>

      {/* Items */}
      <nav className="flex flex-col gap-1 px-2 flex-1">
        {/* Always Data first */}
        <SidebarItem
          icon={<Database className="text-blue-500" />}
          label="Data"
          isExpanded={isExpanded}
          isActive={active === "Data"}
          onClick={() => setActive("Data")}
        />

        {/* Dynamic pinned tags with their uploaded icons */}
        {pinnedTags.map((tag) => (
          <SidebarItem
            key={tag.id}
            icon={tag.iconUrl ? (
              <img
                src={tag.iconUrl}
                alt={tag.name}
                className="w-5 h-5 object-contain"
                style={{ display: "inline-block" }}
              />
            ) : (
              <Tag className="text-green-500" />
            )}
            label={tag.name}
            isExpanded={isExpanded}
            isActive={active === tag.id}
            onClick={() => setActive(tag.id)}
          />
        ))}

        {/* Always Tags after pinned */}
        <SidebarItem
          icon={<Tag className="text-purple-500" />}
          label="Tags"
          isExpanded={isExpanded}
          isActive={active === "Tags"}
          onClick={() => setActive("Tags")}
        />

        {/* Always Recycle Bin */}
        <SidebarItem
          icon={<Trash2 className="text-red-500" />}
          label="Recycle Bin"
          isExpanded={isExpanded}
          isActive={active === "Recycle Bin"}
          onClick={() => setActive("Recycle Bin")}
        />
      </nav>

      {/* Settings at bottom */}
      <div className="p-2 mt-auto">
        <SidebarItem
          icon={<Settings className="text-gray-500" />}
          label="Settings"
          isExpanded={isExpanded}
          isActive={active === "Settings"}
          onClick={() => setActive("Settings")}
        />
      </div>
    </aside>
  );
}
