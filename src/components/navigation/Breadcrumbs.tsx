"use client";

import { useNavigation } from "@/context/NavigationContext";
import { useTabs } from "@/components/tabs/TabsContext";
import { useFileSystem } from "@/context/FileSystemContext";
import { Monitor } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";

interface BreadcrumbsProps {
  folderId?: string | null;
}

export default function Breadcrumbs({ folderId }: BreadcrumbsProps) {
  const { currentFolder, navigateTo } = useNavigation();
  const { activeTab, setTabFolder } = useTabs();
  const { items } = useFileSystem();

  // Build path chain
  const getPath = (folderId: string | null) => {
    if (!folderId) return [];
    const path: { id: string | null; name: string }[] = [];
    let current = items.find((i) => i.id === folderId);
    while (current) {
      path.unshift({ id: current.id, name: current.name });
      current = items.find((i) => i.id === current?.parentId);
    }
    return path;
  };

  const path = getPath(folderId !== undefined ? folderId : currentFolder);

  // collapse after 5th level
  const maxBeforeCollapse = 5;
  let before = path.slice(0, maxBeforeCollapse);
  let hidden: typeof path = [];
  let after: typeof path = [];

  if (path.length > maxBeforeCollapse) {
    hidden = path.slice(maxBeforeCollapse, path.length - 1);
    after = [path[path.length - 1]];
  }

  return (
    <div className="flex-1 px-2">
      <div className="flex items-center w-full h-8 rounded-md border bg-muted px-2 overflow-hidden text-sm">
        {/* PC icon + Home */}
        <span
          className="flex items-center cursor-pointer hover:underline whitespace-nowrap"
          onClick={() => { navigateTo(null); setTabFolder(activeTab, null); }}
        >
          <Monitor className="w-3.5 h-3.5 mr-1" />
          Home
        </span>

        {/* Before-collapse path */}
        {before.map((p) => (
          <span key={p.id} className="flex items-center whitespace-nowrap">
            <span className="mx-1">{">"}</span>
            <span
              className="cursor-pointer hover:underline truncate max-w-[150px]"
              onClick={() => { navigateTo(p.id); setTabFolder(activeTab, p.id); }}
            >
              {p.name}
            </span>
          </span>
        ))}

        {/* Collapsed "..." */}
        {hidden.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <span className="mx-1 cursor-pointer text-muted-foreground hover:underline">
                {"> ..."}
              </span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="min-w-[150px]">
              {hidden.map((p) => (
                <DropdownMenuItem
                  key={p.id}
                  className="truncate"
                  onClick={() => { navigateTo(p.id); setTabFolder(activeTab, p.id); }}
                >
                  {p.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        {/* After-collapse (last folder) */}
        {after.map((p) => (
          <span key={p.id} className="flex items-center whitespace-nowrap">
            <span className="mx-1">{">"}</span>
            <span
              className="cursor-pointer hover:underline truncate max-w-[150px]"
              onClick={() => navigateTo(p.id)}
            >
              {p.name}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
