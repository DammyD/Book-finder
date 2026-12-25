import BookCard from "@/components/BookCard";
import type { Book } from "@/lib/openlibrary";

export default function BookRow({
  id,
  title,
  subtitle,
  books,
}: {
  id: string;
  title: string;
  subtitle?: string;
  books: Book[];
}) {
  return (
    <section aria-labelledby={`${id}-heading`} className="mt-10">
      <h2 id={`${id}-heading`} className="font-heading text-xl font-semibold">
        {title}
      </h2>
      {subtitle && <p className="text-sm text-muted">{subtitle}</p>}

      {books.length === 0 ? (
        <p className="mt-4 text-sm text-muted">We could not load this shelf right now.</p>
      ) : (
        <ul className="mt-4 flex snap-x gap-4 overflow-x-auto pb-3">
          {books.map((book) => (
            <li key={book.id} className="w-36 shrink-0 snap-start sm:w-40">
              <BookCard book={book} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}