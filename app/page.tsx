import { Suspense } from "react";
import { searchBooks } from "@/lib/openlibrary";
import BookCard from "@/components/BookCard";

async function Results() {
  const books = await searchBooks("pride and prejudice", 12);
  return (
    <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {books.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl p-4">
      <Suspense fallback={<p className="mt-4">Loading…</p>}>
        <Results />
      </Suspense>
    </main>
  );
}