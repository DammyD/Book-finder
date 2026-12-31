import BookCard from "@/components/BookCard";
import type { Book } from "@/lib/openlibrary";

export default function RankedBookCard({ book, rank }: { book: Book; rank: number }) {
  return (
    <div className="relative">
      <BookCard book={book} />
      <span
        aria-hidden="true"
        className="absolute right-2 top-2 flex h-8 min-w-8 items-center justify-center rounded-full border border-border bg-background/90 px-2 text-sm font-semibold"
      >
        {rank}
      </span>
    </div>
  );
}