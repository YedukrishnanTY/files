"use client";

import { useEffect, useState, useRef } from "react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  Command,
} from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { Search } from "lucide-react";
import { useNavigation } from "@/context/NavigationContext";
import { useTabs } from "@/components/tabs/TabsContext";
import { useFileSystem } from "@/context/FileSystemContext";

export default function SearchBar() {
  const { navigateTo } = useNavigation();
  const { activeTab, setTabFolder } = useTabs();
  const { items } = useFileSystem();

  // Inline state
  const [queryInline, setQueryInline] = useState("");
  const [inlineOpen, setInlineOpen] = useState(false);

  // Modal state
  const [queryModal, setQueryModal] = useState("");
  const [openModal, setOpenModal] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Recent items
  const recentCount = 6;
  const recent = [
    ...items.filter((i) => i.type === "FOLDER"),
    ...items.filter((i) => i.type === "FILE"),
  ].slice(0, recentCount);

  // Helpers
  const filterItems = (list: typeof items, query: string) =>
    list.filter((it) =>
      it.name.toLowerCase().includes(query.trim().toLowerCase())
    );

  const handleSelect = (it: { id: string; type: "FILE" | "FOLDER"; parentId: string | null }) => {
    if (it.type === "FOLDER") {
      navigateTo(it.id);
      setTabFolder(activeTab, it.id);
    } else {
      if (it.parentId) {
        navigateTo(it.parentId);
        setTabFolder(activeTab, it.parentId);
      } else {
        navigateTo(null);
        setTabFolder(activeTab, null);
      }
    }
    setInlineOpen(false);
    setOpenModal(false);
    setQueryInline("");
    setQueryModal("");
    inputRef.current?.blur();
  };

  // Ctrl+K to toggle modal
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpenModal((v) => !v);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // Outside click closes inline dropdown
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!containerRef.current) return;
      if (!containerRef.current.contains(e.target as Node)) {
        setInlineOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  // Data for inline
  const filteredInline = filterItems(items, queryInline);
  const shownInline =
    queryInline.trim() === ""
      ? recent.slice(0, 4) // limit to 4
      : filteredInline.slice(0, 4); // limit to 4

  // Data for modal
  const filteredModal = filterItems(items, queryModal);
  const shownModal =
    queryModal.trim() === ""
      ? recent.slice(0, 4) // limit to 4
      : filteredModal.slice(0, 8); // modal can show more (say 8)

  return (
    <div ref={containerRef} className="relative w-full max-w-[520px]">
      {/* Navbar Search Input */}
      <div className="relative">
        <Input
          ref={inputRef}
          placeholder="Search files, folders, or apps..."
          value={queryInline}
          onChange={(e) => setQueryInline(e.target.value)}
          onFocus={() => setInlineOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && inlineOpen && shownInline.length > 0) {
              e.preventDefault();
              handleSelect(shownInline[0]);
            }
            if (e.key === "Escape") setInlineOpen(false);
          }}
          className="h-8 text-sm pr-8"
        />
        <Search className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
      </div>

      {/* Inline Dropdown */}
      {inlineOpen && shownInline.length > 0 && (
        <div className="absolute left-0 mt-1 w-full rounded-md border bg-popover shadow-md z-50">
          <Command>
            <CommandList>
              <CommandGroup heading={queryInline.trim() === "" ? "Recent" : "Results"}>
                {shownInline.map((it) => (
                  <CommandItem
                    key={it.id}
                    onSelect={() => handleSelect(it)}
                  >
                    <div className="truncate">
                      <div className="font-medium">{it.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {it.type === "FOLDER" ? "Folder" : "File"}
                      </div>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
              {shownInline.length === 0 && <CommandEmpty>No results found.</CommandEmpty>}
            </CommandList>
          </Command>
        </div>
      )}

      {/* Ctrl+K Modal */}
      <CommandDialog open={openModal} onOpenChange={setOpenModal}>
        <VisuallyHidden>
          <div>Search</div>
        </VisuallyHidden>
        <CommandInput
          placeholder="Type to search..."
          value={queryModal}
          onValueChange={(val: string) => setQueryModal(val)}
        />
        <CommandList>
          {shownModal.length === 0 ? (
            <CommandEmpty>No results found.</CommandEmpty>
          ) : (
            <CommandGroup heading={queryModal.trim() === "" ? "Recent" : "Results"}>
              {shownModal.map((it) => (
                <CommandItem key={it.id} onSelect={() => handleSelect(it)}>
                  {it.name}
                </CommandItem>
              ))}
            </CommandGroup>
          )}
        </CommandList>
      </CommandDialog>
    </div>
  );
}
