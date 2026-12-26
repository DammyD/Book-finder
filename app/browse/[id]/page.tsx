import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import BookCard from "@/components/BookCard";
import { PAGE_SIZE, getSection, getSectionPage } from "@/lib/rows";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string; access?: string }>;
};

type Access = "all" | "free" | "borrow";

function pageHref(id: string, page: number, access: Access) {
  const params = new URLSearchParams();
  if (page > 1) params.set("page", String(page));
  if (access !== "all") params.set("access", access);
  const qs = params.toString();
  return `/browse/${id}${qs ? `?${qs}` : ""}`;
}

export default function BrowsePage({ params, searchParams }: Props) {
  return (
    <main className="mx-auto w-full max-w-6xl p-4">
      <Suspense fallback={<p className="mt-6 text-muted">Loading…</p>}>
        <BrowseContent params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function BrowseContent({ params, searchParams }: Props) {
  const { id } = await params;
  const section = getSection(id);
  if (!section) notFound();

  const sp = await searchParams;
  const page = Math.min(40, Math.max(1, Math.floor(Number(sp.page)) || 1));
  const access: Access =
    section.filterable && (sp.access === "free" || sp.access === "borrow") ? sp.access : "all";

  let result: Awaited<ReturnType<typeof getSectionPage>>;
  try {
    result = await getSectionPage(section.id, page, access);
  } catch {
    return (
      <p className="mt-6">We could not load this shelf right now. Please try again in a moment.</p>
    );
  }

  const { books, total } = result;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const tabs: { key: Access; label: string }[] = [
    { key: "all", label: "All" },
    { key: "free", label: "Free" },
    { key: "borrow", label: "Borrow" },
  ];

  return (
    <>
      <h1 className="mt-4 font-heading text-3xl font-semibold">{section.title}</h1>
      {section.subtitle && <p className="mt-1 text-muted">{section.subtitle}</p>}

      {section.filterable && (
        <nav aria-label="Filter by access" className="mt-5 flex gap-2">
          {tabs.map((tab) => (
            <Link
              key={tab.key}
              href={pageHref(section.id, 1, tab.key)}
              aria-current={access === tab.key ? "page" : undefined}
              className={`rounded-full border px-4 py-2 text-sm ${
                access === tab.key
                  ? "border-accent bg-accent text-accent-foreground"
                  : "border-border bg-surface hover:border-accent"
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </nav>
      )}

      {books.length === 0 ? (
        <p className="mt-8 text-muted">No books to show here yet.</p>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {books.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      )}

      {pageCount > 1 && (
        <nav aria-label="Pages" className="mt-8 flex items-center justify-between">
          {page > 1 ? (
            <Link
              href={pageHref(section.id, page - 1, access)}
              rel="prev"
              className="rounded-full border border-border px-4 py-2 text-sm hover:border-accent"
            >
              Previous
            </Link>
          ) : (
            <span />
          )}
          <span className="text-sm text-muted">
            Page {page} of {pageCount}
          </span>
          {page < pageCount ? (
            <Link
              href={pageHref(section.id, page + 1, access)}
              rel="next"
              className="rounded-full border border-border px-4 py-2 text-sm hover:border-accent"
            >
              Next
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </>
  );
}