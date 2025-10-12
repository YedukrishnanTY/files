"use client";

import { useState, useEffect } from "react";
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
import { useUploadThing, extractUTKey } from "@/utils/uploadthing";

interface FileTypeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  fileType?: {
    id: string;
    extension: string;
    mimeType?: string | null;
    iconUrl?: string | null;
    iconKey?: string | null;
  } | null;
  onSaved: () => void;
}

export default function FileTypeDialog({
  open,
  onOpenChange,
  fileType,
  onSaved,
}: FileTypeDialogProps) {
  const { startUpload, isUploading } = useUploadThing("iconUploader");

  const [extension, setExtension] = useState("");
  const [mimeType, setMimeType] = useState("");
  const [iconUrl, setIconUrl] = useState<string | null>(null);

  // 🚀 hold file until submit
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewLocalUrl, setPreviewLocalUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      if (fileType) {
        // edit mode
        setExtension(fileType.extension);
        setMimeType(fileType.mimeType ?? "");
        setIconUrl(fileType.iconUrl ?? null);
        setSelectedFile(null);
        setPreviewLocalUrl(null);
      } else {
        // create mode → always reset
        setExtension("");
        setMimeType("");
        setIconUrl(null);
        setSelectedFile(null);
        setPreviewLocalUrl(null);
      }
    }
  }, [fileType, open]);

  // cleanup preview
  useEffect(() => {
    return () => {
      if (previewLocalUrl) URL.revokeObjectURL(previewLocalUrl);
    };
  }, [previewLocalUrl]);

  const handleSubmit = async () => {
    if (!extension.trim() || !mimeType.trim() || (!selectedFile && !iconUrl)) {
      toast.error("All fields are required");
      return;
    }
    setIsSubmitting(true);
    let finalIconUrl = iconUrl;
    let finalIconKey = iconUrl ? extractUTKey(iconUrl) : null;
    // upload file only now
    if (selectedFile) {
      try {
        const res = await startUpload([selectedFile]);
        const first = res?.[0];
        if (first) {
          finalIconUrl = first.ufsUrl;
          finalIconKey = first.key;
        }
      } catch {
        toast.error("Upload failed");
        setIsSubmitting(false);
        return;
      }
    }
    const payload = {
      extension,
      mimeType,
      iconUrl: finalIconUrl,
      iconKey: finalIconKey,
    };
    let ok = false;
    try {
      if (fileType) {
        const res = await fetch(`/api/filetypes/${fileType.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        ok = res.ok;
        if (ok) toast.success("File type updated");
      } else {
        const res = await fetch("/api/filetypes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        ok = res.ok;
        if (ok) toast.success("File type created");
      }
    } catch {
      ok = false;
    }
    if (!ok) {
      toast.error("Failed to save file type");
      setIsSubmitting(false);
      return;
    }
    onSaved();
    onOpenChange(false);
    setIsSubmitting(false);
  };

  // ✅ Button active only when all 3 fields filled
  const isFormComplete =
    extension.trim() !== "" && mimeType.trim() !== "" && (selectedFile || iconUrl);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {fileType ? "Edit File Type" : "Add File Type"}
          </DialogTitle>
          <DialogDescription>
            Fill out the fields below and click save.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Input
            placeholder="Extension (e.g. pdf)"
            value={extension}
            onChange={(e) => setExtension(e.target.value)}
          />
          <Input
            placeholder="MIME type"
            value={mimeType}
            onChange={(e) => setMimeType(e.target.value)}
          />

          <div className="space-y-2">
            <label className="text-sm font-medium">
              Icon (PNG or SVG, max 1MB)
            </label>

            {(previewLocalUrl || iconUrl) ? (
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

          <Button
            onClick={handleSubmit}
            disabled={!isFormComplete || isUploading || isSubmitting}
          >
            {fileType ? "Update" : "Create"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
