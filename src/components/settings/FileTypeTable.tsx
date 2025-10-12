"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

type FileType = {
  id: string;
  extension: string;
  iconUrl?: string | null;
  iconKey?: string | null;
  mimeType?: string | null;
};

export default function FileTypeTable({
  refreshKey,
  onEdit,
}: {
  refreshKey: number;
  onEdit: (ft: FileType) => void;
}) {
  const [fileTypes, setFileTypes] = useState<FileType[]>([]);
  const [page, setPage] = useState(1);
  const pageSize = 5;

  useEffect(() => {
    fetch("/api/filetypes")
      .then((res) => res.json())
      .then((data) => {
        setFileTypes(data); // backend now returns only current user's filetypes
        setPage(1); // reset to first page
      });
  }, [refreshKey]);

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/filetypes/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");

      setFileTypes((prev) => prev.filter((ft) => ft.id !== id));
      toast.success("File type deleted");
    } catch (err) {
      toast.error("Failed to delete file type");
    }
  };

  // Pagination logic
  const totalPages = Math.ceil(fileTypes.length / pageSize);
  const paginated = fileTypes.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-2">
      <table className="w-full border table-fixed">
        <thead>
          <tr className="bg-muted text-left">
            <th className="p-2 w-1/4 text-center">Extension</th>
            <th className="p-2 w-1/4 text-center">Icon</th>
            <th className="p-2 w-1/4 text-center">MIME Type</th>
            <th className="p-2 w-1/4 text-center">Actions</th>
          </tr>
        </thead>
        <tbody>
          {paginated.map((ft) => (
            <tr key={ft.id} className="border-t">
              <td className="p-2 w-1/4 text-center align-middle">.{ft.extension}</td>
              <td className="p-2 w-1/4 text-center align-middle">
                {ft.iconUrl ? (
                  <img
                    src={ft.iconUrl}
                    alt={ft.extension}
                    className="w-6 h-6 object-contain mx-auto"
                    style={{ display: "inline-block" }}
                  />
                ) : (
                  <span className="text-gray-400">-</span>
                )}
              </td>
              <td className="p-2 w-1/4 text-center align-middle">{ft.mimeType ?? "-"}</td>
              <td className="p-2 w-1/4 text-center align-middle">
                <div className="flex gap-2 justify-center">
                  <Button size="sm" variant="outline" onClick={() => onEdit(ft)}>
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDelete(ft.id)}
                  >
                    Delete
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Pagination Controls */}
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
