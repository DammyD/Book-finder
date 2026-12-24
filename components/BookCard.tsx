import type { Access, Book } from "@/lib/openlibrary";
import Link from "next/link";
import AccessBadge from "@/components/AccessBadge";
// import type { Book } from "@/lib/openlibrary";

const badge: Record<Access, { label: string; className: string }> = {
  free: { label: "Free", className: "bg-free text-free-foreground" },
  borrow: { label: "Borrow", className: "bg-borrow text-borrow-foreground" },
  none: { label: "Find it", className: "bg-find text-find-foreground" },
};

export default function BookCard({ book }: { book: Book }) {
  return (
    <Link href={`/books/${book.id}`} className="group block">
      <article>
        <div className="relative aspect-[2/3] overflow-hidden rounded-xl border border-border bg-surface transition-transform duration-200 group-hover:-translate-y-1">
          {book.coverUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={book.coverUrl}
              alt={`Cover of ${book.title}`}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center p-3 text-center text-sm">
              {book.title}
            </div>
          )}
          <AccessBadge access={book.access} className="absolute left-2 top-2" />
        </div>
        <h3 className="mt-2 line-clamp-2 font-heading text-sm font-semibold">{book.title}</h3>
        <p className="line-clamp-1 text-xs text-muted">
          {book.authors[0] ?? "Unknown author"}
          {book.firstPublishYear ? ` · ${book.firstPublishYear}` : ""}
        </p>
      </article>
    </Link>
  );
}