"use client";

interface FileIconProps {
  type: "file" | "folder";
  extension?: string;
  folderIcon?: string;
  className?: string;
}

export default function FileIcon({ type, extension, folderIcon, className }: FileIconProps) {
  if (type === "folder") {
    return (
      <img
        src={folderIcon || "/icons/folders/folder.png"}
        alt="folder"
        className={`${className} object-contain`}
      />
    );
  }

  return (
    <img
      src={`/icons/files/${extension || "file"}.png`}
      alt={extension || "file"}
      className={`${className} object-contain`}
    />
  );
}
