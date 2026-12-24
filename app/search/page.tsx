import { Suspense } from "react";
import BookCard from "@/components/BookCard";
import { cleanQuery, rankBooks, searchBooks, type Book } from "@/lib/openlibrary";

type SearchParams = Promise<{ q?: string | string[] }>;

export default function SearchPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="mx-auto w-full max-w-6xl p-4">
      <Suspense fallback={<p className="mt-6 text-muted">Searching…</p>}>
        <SearchResults searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function SearchResults({ searchParams }: { searchParams: SearchParams }) {
  const { q } = await searchParams;
  const raw = (Array.isArray(q) ? q[0] : q) ?? "";
  const query = cleanQuery(raw);

  if (!query) {
    return (
      <p className="mt-6 text-muted">
        {raw.trim()
          ? "Please search using letters or numbers."
          : "Type a book title or an author to search."}
      </p>
    );
  }

  let books: Book[];
  try {
    books = rankBooks(await searchBooks(query, 40), query).slice(0, 24);
  } catch {
    return (
      <p className="mt-6">
        Search is not available right now. Please try again in a moment.
      </p>
    );
  }

  if (books.length === 0) {
    return (
      <p className="mt-6">
        No books found for “{query}”. Try a different spelling, or just the author’s name.
      </p>
    );
  }

  return (
    <>
      <p className="mt-6 text-sm text-muted">
        {books.length} results for “{query}”
      </p>
      <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {books.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>
    </>
  );
}