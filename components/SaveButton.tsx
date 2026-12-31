"use client";

import { useSyncExternalStore } from "react";
import type { Book } from "@/lib/openlibrary";
import {
  addToShelf,
  getShelfServerSnapshot,
  getShelfSnapshot,
  removeFromShelf,
  subscribeToShelf,
} from "@/lib/shelf";

export default function SaveButton({ book }: { book: Book }) {
  const shelf = useSyncExternalStore(subscribeToShelf, getShelfSnapshot, getShelfServerSnapshot);
  const saved = shelf?.some((item) => item.id === book.id) ?? false;

  function toggle() {
    if (saved) removeFromShelf(book.id);
    else addToShelf(book);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={saved}
      className={`mt-4 cursor-pointer rounded-full border px-5 py-2 text-sm font-medium transition-colors ${
        saved
          ? "border-accent bg-accent text-accent-foreground"
          : "border-border bg-surface hover:border-accent"
      }`}
    >
      {saved ? "Saved to your shelf" : "Save to my shelf"}
    </button>
  );
}