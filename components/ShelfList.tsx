"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import BookCard from "@/components/BookCard";
import {
  getShelfServerSnapshot,
  getShelfSnapshot,
  removeFromShelf,
  subscribeToShelf,
} from "@/lib/shelf";

export default function ShelfList() {
  const books = useSyncExternalStore(subscribeToShelf, getShelfSnapshot, getShelfServerSnapshot);

  if (books === null) {
    return <p className="mt-6 text-muted">Loading your shelf…</p>;
  }

  if (books.length === 0) {
    return (
      <div className="mt-8 rounded-xl border border-border bg-surface p-6">
        <p className="font-medium">Your shelf is empty.</p>
        <p className="mt-1 text-sm text-muted">
          Open any book and choose “Save to my shelf”. You can start from the{" "}
          <Link href="/genres" className="text-accent underline">
            genres
          </Link>{" "}
          or{" "}
          <Link href="/explore" className="text-accent underline">
            what is popular
          </Link>
          .
        </p>
      </div>
    );
  }

  return (
    <>
      <p className="mt-4 text-sm text-muted">
        {books.length} {books.length === 1 ? "book" : "books"} saved
      </p>
      <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {books.map((book) => (
          <li key={book.id}>
            <BookCard book={book} />
            <button
              type="button"
              onClick={() => removeFromShelf(book.id)}
              aria-label={`Remove ${book.title} from your shelf`}
              className="mt-2 cursor-pointer text-xs text-muted underline hover:text-foreground"
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}