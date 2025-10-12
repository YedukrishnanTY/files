"use client";

export default function BottomBar() {
  // dummy data for now
  const totalItems = 10;
  const selectedItems = 2;
  const selectedSize = "2 GB";

  return (
    <div className="h-7 px-3 flex items-center justify-between border-t border-border bg-muted text-xs text-muted-foreground">
      {/* Total items */}
      <span>{totalItems} items</span>

      {/* Selected info (only show if something selected) */}
      {selectedItems > 0 && (
        <span>
          {selectedItems} item{selectedItems > 1 ? "s" : ""} selected {selectedSize}
        </span>
      )}
    </div>
  );
}
