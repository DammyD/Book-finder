import type { Book } from "@/lib/openlibrary";

const KEY = "book-finder-shelf";
const listeners = new Set<() => void>();
const empty: Book[] = [];

let cachedRaw: string | null = null;
let cachedBooks: Book[] = empty;

function isSavedBook(value: unknown): value is Book {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === "string" &&
    /^OL\d+W$/.test(v.id) &&
    typeof v.title === "string" &&
    Array.isArray(v.authors) &&
    typeof v.access === "string"
  );
}

function read(): Book[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw === cachedRaw) return cachedBooks;
    cachedRaw = raw;
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    cachedBooks = Array.isArray(parsed) ? parsed.filter(isSavedBook) : empty;
    return cachedBooks;
  } catch {
    return empty;
  }
}

function write(books: Book[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(books));
  } catch {
  }
  listeners.forEach((listener) => listener());
}

export function subscribeToShelf(callback: () => void) {
  listeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

export function getShelfSnapshot(): Book[] | null {
  return read();
}

export function getShelfServerSnapshot(): Book[] | null {
  return null;
}

export function addToShelf(book: Book) {
  const current = read();
  if (current.some((item) => item.id === book.id)) return;
  write([
    {
      id: book.id,
      title: book.title,
      authors: book.authors,
      firstPublishYear: book.firstPublishYear,
      editionCount: book.editionCount,
      coverUrl: book.coverUrl,
      coverId: book.coverId,
      access: book.access,
      openLibraryUrl: book.openLibraryUrl,
    },
    ...current,
  ]);
}

export function removeFromShelf(id: string) {
  write(read().filter((item) => item.id !== id));
}