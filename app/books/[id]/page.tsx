import { Suspense } from "react";
import { notFound } from "next/navigation";
import AccessBadge from "@/components/AccessBadge";
import WhereToGet from "@/components/WhereToGet";
import { coverUrl, getBook, type BookDetail } from "@/lib/openlibrary";
import SaveButton from "@/components/SaveButton";

export default function BookPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="mx-auto w-full max-w-5xl p-4">
      <Suspense fallback={<p className="mt-8 text-muted">Loading book…</p>}>
        <BookDetails params={params} />
      </Suspense>
    </main>
  );
}

async function BookDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  let book: BookDetail | undefined;
  try {
    book = await getBook(id);
  } catch {
    return (
      <p className="mt-8">We could not load this book right now. Please try again in a moment.</p>
    );
  }
  if (!book) notFound();

  return (
    <article className="mt-8 grid gap-8 md:grid-cols-[260px_1fr]">
      <div className="aspect-[2/3] w-full max-w-[260px] overflow-hidden rounded-xl border border-border bg-surface">
        {book.coverId ? (
          <img
            src={coverUrl(book.coverId, "L")}
            alt={`Cover of ${book.title}`}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center p-4 text-center">
            {book.title}
          </div>
        )}
      </div>

      <div>
        <AccessBadge access={book.access} />
        <h1 className="mt-3 font-heading text-3xl font-semibold">{book.title}</h1>
        <p className="mt-1 text-muted">
          {book.authors.join(", ") || "Unknown author"}
          {book.firstPublishYear ? ` · first published ${book.firstPublishYear}` : ""}
        </p>
        <SaveButton book={book} />
        {book.description ? (
          <p className="mt-6 whitespace-pre-line leading-relaxed">{book.description}</p>
        ) : (
          <p className="mt-6 text-muted">No description is available for this book yet.</p>
        )}

        {book.subjects.length > 0 && (
          <ul className="mt-6 flex flex-wrap gap-2" aria-label="Subjects">
            {book.subjects.map((subject) => (
              <li key={subject} className="rounded-full border border-border px-3 py-1 text-xs">
                {subject}
              </li>
            ))}
          </ul>
        )}

        <WhereToGet book={book} />
      </div>
    </article>
  );
}