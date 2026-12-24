import type { BookDetail } from "@/lib/openlibrary";
import { storeLinks } from "@/lib/stores";

export default function WhereToGet({ book }: { book: BookDetail }) {
  return (
    <section
      aria-labelledby="where-heading"
      className="mt-8 rounded-xl border border-border bg-surface p-5"
    >
      <h2 id="where-heading" className="font-heading text-lg font-semibold">
        Where to get it
      </h2>

      {book.access === "free" && (
        <p className="mt-3">
          <span className="font-medium">Free to read.</span>{" "}
          <a
            href={book.openLibraryUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent underline"
          >
            Read it on Open Library
          </a>
        </p>
      )}

      {book.access === "borrow" && (
        <p className="mt-3">
          <span className="font-medium">Borrow for free.</span> You need a free Open Library
          account, and availability can vary.{" "}
          <a
            href={book.openLibraryUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent underline"
          >
            Check it on Open Library
          </a>
        </p>
      )}

      {book.access === "none" && (
        <p className="mt-3 text-muted">
          We did not find a free or borrowable copy of this book on Open Library.
        </p>
      )}
            <div className="mt-5 border-t border-border pt-4">
        <h3 className="font-medium">
          {book.access === "none" ? "Look for it in a store" : "Want your own copy?"}
        </h3>
        <p className="mt-1 text-sm text-muted">
          These links search each store. We do not know prices or whether the book is in stock.
        </p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {storeLinks(book.title).map((store) => (
            <li key={store.name}>
              <a
                href={store.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block rounded-full border border-border px-4 py-2 text-sm hover:border-accent"
              >
                Search on {store.name}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}