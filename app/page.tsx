import { Suspense } from "react";
import { searchBooks } from "@/lib/openlibrary";

async function Results() {
  const books = await searchBooks("pride and prejudice", 10);
  return (
    <ul className="mt-4 space-y-2">
      {books.map((book) => (
        <li key={book.id}>
          {book.title} by {book.authors.join(", ") || "unknown"}: {book.access}
        </li>
      ))}
    </ul>
  );
}

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="text-2xl font-semibold">Book finder test</h1>
      <Suspense fallback={<p className="mt-4">Loading…</p>}>
        <Results />
      </Suspense>
    </main>
  );
}