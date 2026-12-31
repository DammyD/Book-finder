import { Suspense } from "react";
import Link from "next/link";
import RankedBookCard from "@/components/RankedBookCard";
import { getTopTen } from "@/lib/rows";
import type { Book } from "@/lib/openlibrary";

const periods = [
  { key: "today", label: "Today", api: "daily" },
  { key: "week", label: "This week", api: "weekly" },
  { key: "month", label: "This month", api: "monthly" },
] as const;

type Props = { searchParams: Promise<{ period?: string }> };

export default function ExplorePage({ searchParams }: Props) {
  return (
    <main className="mx-auto w-full max-w-6xl p-4">
      <h1 className="mt-4 font-heading text-3xl font-semibold">Explore</h1>
      <p className="mt-1 text-muted">
        The most popular books on Open Library right now. This reflects what its readers are
        opening, not sales.
      </p>
      <Suspense fallback={<p className="mt-6 text-muted">Loading…</p>}>
        <TopTen searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function TopTen({ searchParams }: Props) {
  const { period } = await searchParams;
  const current = periods.find((p) => p.key === period) ?? periods[1];

  let books: Book[] = [];
  let failed = false;
  try {
    books = await getTopTen(current.api);
  } catch {
    failed = true;
  }

  return (
    <>
      <nav aria-label="Time period" className="mt-5 flex gap-2">
        {periods.map((p) => (
          <Link
            key={p.key}
            href={`/explore?period=${p.key}`}
            aria-current={current.key === p.key ? "page" : undefined}
            className={`rounded-full border px-4 py-2 text-sm ${
              current.key === p.key
                ? "border-accent bg-accent text-accent-foreground"
                : "border-border bg-surface hover:border-accent"
            }`}
          >
            {p.label}
          </Link>
        ))}
      </nav>

      {failed || books.length === 0 ? (
        <p className="mt-8 text-muted">We could not load this list right now. Please try again in a moment.</p>
      ) : (
        <ol className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {books.map((book, i) => (
            <li key={book.id}>
              <RankedBookCard book={book} rank={i + 1} />
            </li>
          ))}
        </ol>
      )}
    </>
  );
}