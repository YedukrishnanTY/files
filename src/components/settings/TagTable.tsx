"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { useTags, type Tag as TagType } from "@/context/TagsContext";

// Extend the context Tag type to include `order` locally
type Tag = TagType & { order?: number };

export default function TagTable({
  refreshKey,
  onEdit,
}: {
  refreshKey: number;
  onEdit: (tag: Tag) => void;
}) {
  const { tags, setTags, fetchTags } = useTags();
  const [page, setPage] = useState(1);
  const pageSize = 5;

  useEffect(() => {
    fetchTags(); // fetchTags now only gets current user's tags
    setPage(1);
  }, [refreshKey, fetchTags]);

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/tags/${id}`, { method: "DELETE" });
    if (res.ok) {
      setTags((prev: Tag[]) => prev.filter((t: Tag) => t.id !== id));
      toast.success("Tag deleted successfully");
    } else {
      toast.error("Failed to delete tag");
    }
  };

  const handleTogglePinned = async (id: string, newPinned: boolean) => {
    if (newPinned && tags.filter((t) => t.pinned).length >= 5) {
      toast.error("You can only pin up to 5 tags");
      return;
    }

    const res = await fetch(`/api/tags/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pinned: newPinned }),
    });

    if (res.ok) {
      setTags((prev: Tag[]) =>
        prev.map((t: Tag) => (t.id === id ? { ...t, pinned: newPinned } : t))
      );
      toast.success(
        newPinned ? "Tag pinned to sidebar" : "Tag unpinned from sidebar"
      );
    } else {
      toast.error("Failed to update tag");
    }
  };

  const handleReorder = async (id: string, direction: "up" | "down") => {
    const index = tags.findIndex((t) => t.id === id);
    if (index === -1) return;

    const swapIndex = direction === "up" ? index - 1 : index + 1;
    if (swapIndex < 0 || swapIndex >= tags.length) return;

    const currentTag = tags[index] as Tag;
    const swapTag = tags[swapIndex] as Tag;

    const currentOrder = currentTag.order ?? index;
    const swapOrder = swapTag.order ?? swapIndex;

    try {
      const [r1, r2] = await Promise.all([
        fetch(`/api/tags/${currentTag.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ order: swapOrder }),
        }),
        fetch(`/api/tags/${swapTag.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ order: currentOrder }),
        }),
      ]);

      if (!r1.ok || !r2.ok) throw new Error("Server refused reorder");

      setTags((prev: Tag[]) => {
        const next = [...prev] as Tag[];
        [next[index], next[swapIndex]] = [next[swapIndex], next[index]];
        next[index] = { ...next[index], order: swapOrder };
        next[swapIndex] = { ...next[swapIndex], order: currentOrder };
        return next;
      });

      toast.success("Reordered successfully");
    } catch {
      toast.error("Failed to reorder");
    }
  };

  const totalPages = Math.ceil(tags.length / pageSize);
  const paginated = tags.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-2 overflow-hidden">
      <table className="w-full border table-fixed">
        <thead>
          <tr className="bg-muted text-left">
            <th className="p-2 w-1/6 text-left">Name</th>
            <th className="p-2 w-1/6 text-center">Color</th>
            <th className="p-2 w-1/6 text-center">Icon</th>
            <th className="p-2 w-1/6 text-center">Pinned</th>
            <th className="p-2 w-1/6 text-center">Sort</th>
            <th className="p-2 w-1/6 text-center">Actions</th>
          </tr>
        </thead>
        <tbody>
          {paginated.map((tag) => {
            const isFirstOverall = tags[0]?.id === tag.id;
            const isLastOverall = tags[tags.length - 1]?.id === tag.id;
            return (
              <tr key={tag.id} className="border-t">
                <td className="p-2 w-1/6 truncate">{tag.name}</td>
                <td className="p-2 w-1/6 text-center align-middle">
                  {tag.color ? (
                    <span className="inline-flex items-center gap-2">
                      <span
                        className="w-4 h-4 rounded-full border"
                        style={{ background: tag.color }}
                      />
                      <span className="truncate">{tag.color}</span>
                    </span>
                  ) : (
                    "-"
                  )}
                </td>
                <td className="p-2 w-1/6 text-center align-middle">
                  {tag.iconUrl ? (
                    <img
                      src={tag.iconUrl}
                      alt="tag icon"
                      className="w-6 h-6 object-contain mx-auto"
                    />
                  ) : (
                    "-"
                  )}
                </td>
                <td className="p-2 w-1/6 text-center">
                  <Switch
                    checked={tag.pinned}
                    onCheckedChange={(val) => handleTogglePinned(tag.id, val)}
                  />
                </td>
                <td className="p-2 w-1/6 text-center">
                  <div className="inline-flex gap-1">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isFirstOverall}
                      onClick={() => handleReorder(tag.id, "up")}
                      title="Move up"
                    >
                      ↑
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isLastOverall}
                      onClick={() => handleReorder(tag.id, "down")}
                      title="Move down"
                    >
                      ↓
                    </Button>
                  </div>
                </td>
                <td className="p-2 w-1/6 text-center">
                  <div className="inline-flex gap-1">
                    <Button size="sm" variant="outline" onClick={() => onEdit(tag)}>
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(tag.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            Prev
          </Button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <Button
              key={p}
              size="sm"
              variant={p === page ? "default" : "outline"}
              onClick={() => setPage(p)}
            >
              {p}
            </Button>
          ))}
          <Button
            size="sm"
            variant="outline"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
