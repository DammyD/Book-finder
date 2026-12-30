import Link from "next/link";
import { sections } from "@/lib/rows";

export default function GenresPage() {
  const genres = sections.filter((section) => section.genre);

  return (
    <main className="mx-auto w-full max-w-6xl p-4">
      <h1 className="mt-4 font-heading text-3xl font-semibold">Genres</h1>
      <p className="mt-1 text-muted">
        Pick a genre to see free books and books you can borrow.
      </p>
      <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {genres.map((genre) => (
          <li key={genre.id}>
            <Link
              href={`/browse/${genre.id}`}
              className="block rounded-xl border border-border bg-surface p-4 font-heading font-semibold hover:border-accent"
            >
              {genre.title}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}