import Link from "next/link";
import BookCard from "@/components/BookCard";
import RankedBookCard from "@/components/RankedBookCard";
import type { Book } from "@/lib/openlibrary";

export default function BookRow({
  id,
  title,
  subtitle,
  books,
  href,
  ranked = false,
}: {
  id: string;
  title: string;
  subtitle?: string;
  books: Book[];
  href?: string;
  ranked?: boolean;
}) {
  return (
    <section aria-labelledby={`${id}-heading`} className="mt-10">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 id={`${id}-heading`} className="font-heading text-xl font-semibold">
            {title}
          </h2>
          {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
        </div>
        {href && (
          <Link href={href} className="shrink-0 text-sm text-accent underline">
            See all
          </Link>
        )}
      </div>

      {books.length === 0 ? (
        <p className="mt-4 text-sm text-muted">We could not load this shelf right now.</p>
      ) : (
        <ul className="mt-4 flex snap-x gap-4 overflow-x-auto pb-3">
          {books.map((book, i) => (
            <li key={book.id} className="w-36 shrink-0 snap-start sm:w-40">
              {ranked ? <RankedBookCard book={book} rank={i + 1} /> : <BookCard book={book} />}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}