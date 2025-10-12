"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";

// Added `iconUrl?: string | null`
export type Tag = {
  id: string;
  name: string;
  color?: string | null;
  iconUrl?: string | null; // <-- 👈 added
  pinned: boolean;
  order: number;
};

type TagsContextType = {
  tags: Tag[];
  setTags: React.Dispatch<React.SetStateAction<Tag[]>>;
  pinnedTags: Tag[];
  fetchTags: () => Promise<void>;
};

const TagsContext = createContext<TagsContextType | undefined>(undefined);

export function TagsProvider({ children }: { children: ReactNode }) {
  const [tags, setTags] = useState<Tag[]>([]);
  const pinnedTags = tags.filter((t) => t.pinned);

  const fetchTags = useCallback(async () => {
    try {
      const res = await fetch("/api/tags", { cache: "no-store" });
      if (res.ok) {
        let data: Tag[] = await res.json();
        // Always sort by order ascending
        data = data.sort((a, b) => a.order - b.order);
        setTags(data);
      } else {
        console.error("Failed to fetch tags");
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    fetchTags();
  }, [fetchTags]);

  return (
    <TagsContext.Provider value={{ tags, setTags, pinnedTags, fetchTags }}>
      {children}
    </TagsContext.Provider>
  );
}

export function useTags() {
  const ctx = useContext(TagsContext);
  if (!ctx) throw new Error("useTags must be used within a TagsProvider");
  return ctx;
}
