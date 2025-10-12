"use client";

import { useState, useEffect, useMemo } from "react";
import { useTags } from "@/context/TagsContext";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { extractUTKey, useUploadThing } from "@/utils/uploadthing";

interface TagDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tag?: {
    id: string;
    name: string;
    color?: string | null;
    iconUrl?: string | null;
  } | null;
  onSaved: () => void;
}

export default function TagDialog({
  open,
  onOpenChange,
  tag,
  onSaved,
}: TagDialogProps) {
  const { startUpload, isUploading } = useUploadThing("iconUploader");
  const [name, setName] = useState("");
  const [color, setColor] = useState("");
  const [iconUrl, setIconUrl] = useState<string | null>(null);

  // Deferred upload
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewLocalUrl, setPreviewLocalUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { fetchTags } = useTags();

  const originalKey = useMemo(
    () => extractUTKey(tag?.iconUrl ?? null),
    [tag?.iconUrl]
  );

  useEffect(() => {
    if (open) {
      if (tag) {
        // Edit mode → fill with existing data
        setName(tag.name);
        setColor(tag.color ?? "");
        setIconUrl(tag.iconUrl ?? null);
        setSelectedFile(null);
        setPreviewLocalUrl(null);
      } else {
        // Create mode → reset fields every time dialog opens
        setName("");
        setColor("");
        setIconUrl(null);
        setSelectedFile(null);
        setPreviewLocalUrl(null);
      }
    }
  }, [open, tag]);

  const handleSubmit = async () => {
    if (!name.trim() || !color || !(selectedFile || iconUrl)) {
      toast.error("All fields (name, color, icon) are required");
      return;
    }
    setIsSubmitting(true);
    let finalUrl = iconUrl;
    let finalKey = iconUrl ? extractUTKey(iconUrl) : null;
    if (selectedFile) {
      try {
        const res = await startUpload([selectedFile]);
        const first = res?.[0];
        if (first) {
          finalUrl = first.ufsUrl;
          finalKey = first.key;
        }
      } catch {
        toast.error("Upload failed");
        setIsSubmitting(false);
        return;
      }
    }
    const payload = {
      name,
      color,
      iconUrl: finalUrl,
      iconKey: finalKey,
    };
    let ok = false;
    try {
      if (tag) {
        const res = await fetch(`/api/tags/${tag.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        ok = res.ok;
        if (ok) toast.success("Tag updated successfully");
      } else {
        const res = await fetch("/api/tags", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        ok = res.ok;
        if (ok) toast.success("Tag created successfully");
      }
    } catch {
      ok = false;
    }
    if (!ok) {
      toast.error("Failed to save tag");
      setIsSubmitting(false);
      return;
    }
    await fetchTags();
    onSaved();
    onOpenChange(false);
    setIsSubmitting(false);
  };

  // ✅ Button active only if ALL fields are provided
  const isFormValid = !!name.trim() && !!color && !!(selectedFile || iconUrl);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{tag ? "Edit Tag" : "Add Tag"}</DialogTitle>
          <DialogDescription>
            Fill out the fields below and click save.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Input
            placeholder="Tag name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <div className="space-y-2">
            <label className="text-sm font-medium">Color</label>
            <Input
              type="color"
              value={color || "#000000"}
              onChange={(e) => setColor(e.target.value)}
            />
          </div>

          {/* Icon Upload */}
          <div className="space-y-2">
            <label className="text-sm font-medium">
              Icon (PNG or SVG, max 1MB)
            </label>

            {previewLocalUrl || iconUrl ? (
              <div className="flex items-center gap-2">
                <img
                  src={previewLocalUrl ?? iconUrl ?? ""}
                  alt="icon preview"
                  className="w-10 h-10 object-contain border rounded"
                />
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    setSelectedFile(null);
                    setPreviewLocalUrl(null);
                    setIconUrl(null);
                  }}
                  disabled={isUploading || isSubmitting}
                >
                  Remove
                </Button>
              </div>
            ) : (
              <Input
                type="file"
                accept=".png,.svg"
                disabled={isUploading}
                onChange={(e) => {
                  if (!e.target.files || e.target.files.length === 0) return;
                  const file = e.target.files[0];
                  const okTypes = ["image/png", "image/svg+xml"];
                  if (!okTypes.includes(file.type)) {
                    toast.error("Only PNG or SVG are allowed.");
                    e.target.value = "";
                    return;
                  }
                  if (file.size > 1_000_000) {
                    toast.error("Max file size is 1MB.");
                    e.target.value = "";
                    return;
                  }
                  setSelectedFile(file);
                  const previewUrl = URL.createObjectURL(file);
                  setPreviewLocalUrl(previewUrl);
                }}
              />
            )}
          </div>

          <div className="pt-2">
            <Button
              onClick={handleSubmit}
              disabled={!isFormValid || isUploading || isSubmitting}
            >
              {tag ? "Update" : "Create"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
