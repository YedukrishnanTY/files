"use client";

import { useState } from "react";
import { useUploadThing } from "@/utils/uploadthing";
import { Button } from "@/components/ui/button";

type Uploaded = { ufsUrl: string; key: string };

export function IconUploader({
  label = "Icon (SVG or PNG, up to 1MB)",
  initialUrl,
  onChange,
  disabled,
}: {
  label?: string;
  initialUrl?: string | null;
  onChange: (file: Uploaded | null) => void; // null = cleared
  disabled?: boolean;
}) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(initialUrl ?? null);
  const [uploading, setUploading] = useState(false);

  const { startUpload, isUploading } = useUploadThing("iconUploader");

  const handleChoose = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];

    // Extra client-side guard (server also enforces)
    const okTypes = ["image/png", "image/svg+xml"];
    if (!okTypes.includes(file.type)) {
      alert("Only PNG or SVG are allowed.");
      e.target.value = "";
      return;
    }
    if (file.size > 1_000_000) {
      alert("Max file size is 1MB.");
      e.target.value = "";
      return;
    }

    setUploading(true);
    try {
      const res = await startUpload([file]);
      const first = res?.[0];
      if (first) {
        setPreviewUrl(first.ufsUrl);
        onChange({ ufsUrl: first.ufsUrl, key: first.key });
      }
    } finally {
      setUploading(false);
      e.target.value = ""; // allow re-selecting same file
    }
  };

  const handleClear = () => {
    setPreviewUrl(null);
    onChange(null);
  };

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium">{label}</label>

      {previewUrl ? (
        <div className="flex items-center gap-3">
          {/* don’t set width/height attributes if SVG; Tailwind class is fine */}
          <img
            src={previewUrl}
            alt="icon preview"
            className="h-8 w-8 rounded border"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleClear}
            disabled={disabled || uploading || isUploading}
          >
            Remove
          </Button>
        </div>
      ) : (
        <input
          type="file"
          accept=".png,.svg"
          onChange={handleChoose}
          disabled={disabled || uploading || isUploading}
        />
      )}

      <p className="text-xs text-muted-foreground">
        Recommended: square icon (e.g. 64×64). Allowed types: <b>PNG</b> or <b>SVG</b>. Max 1MB.
      </p>
    </div>
  );
}
