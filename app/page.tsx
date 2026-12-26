import { Suspense } from "react";
import BookRow from "@/components/BookRow";
import { getHomeRows } from "@/lib/rows";

async function HomeRows() {
  const rows = await getHomeRows();
  return (
    <>
      {rows.map((row) => (
<BookRow key={row.id} {...row} href={`/browse/${row.id}`} />      ))}
    </>
  );
}

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl p-4">
      <Suspense fallback={<p className="mt-8 text-muted">Loading shelves…</p>}>
        <HomeRows />
      </Suspense>
    </main>
  );
}