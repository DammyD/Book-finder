import { Suspense } from "react";
import BookRow from "@/components/BookRow";
import FeaturedBanner from "@/components/FeaturedBanner";
import { getFeaturedBooks, getHomeRows, type FeaturedBook } from "@/lib/rows";

async function Banner() {
  let books: FeaturedBook[] = [];
  try {
    books = await getFeaturedBooks();
  } catch {
    return null;
  }
  return <FeaturedBanner books={books} />;
}

async function HomeRows() {
  const rows = await getHomeRows();
  return (
    <>
      {rows.map((row) => (
        <BookRow key={row.id} {...row} href={`/browse/${row.id}`} />
      ))}
    </>
  );
}

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl p-4">
      <Suspense
        fallback={<div aria-hidden="true" className="h-72 rounded-2xl border border-border bg-surface" />}
      >
        <Banner />
      </Suspense>
      <Suspense fallback={<p className="mt-8 text-muted">Loading shelves…</p>}>
        <HomeRows />
      </Suspense>
    </main>
  );
}