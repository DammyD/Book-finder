"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import AccessBadge from "@/components/AccessBadge";
import { coverUrl } from "@/lib/openlibrary"; // NEW
import type { FeaturedBook } from "@/lib/rows";

const INTERVAL_MS = 6000;

function subscribeToMotionPreference(callback: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

export default function FeaturedBanner({ books }: { books: FeaturedBook[] }) {
  const [index, setIndex] = useState(0);
  const [interacting, setInteracting] = useState(false);

  const reduceMotion = useSyncExternalStore(
    subscribeToMotionPreference,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );

  const running = !interacting && !reduceMotion && books.length > 1; // CHANGED: no paused

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % books.length);
    }, INTERVAL_MS);
    return () => clearInterval(timer);
  }, [running, books.length]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured books"
      aria-live={running ? "off" : "polite"}
      className="relative overflow-hidden rounded-2xl border border-border bg-surface"
      onMouseEnter={() => setInteracting(true)}
      onMouseLeave={() => setInteracting(false)}
      onFocus={() => setInteracting(true)}
      onBlur={() => setInteracting(false)}
    >
      <div className="grid">
        {books.map((book, i) => {
          const active = i === index;
          return (
            <div
              key={book.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${books.length}`}
              inert={!active}
              className={`relative col-start-1 row-start-1 transition-opacity duration-700 ease-in-out ${
                active ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
            >
              {book.coverId && (
                <img
                  src={coverUrl(book.coverId, "L")}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 h-full w-full scale-110 object-cover opacity-25 blur-3xl"
                />
              )}

              <div className="relative flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-8">
                <Link href={`/books/${book.id}`} className="block w-32 shrink-0 sm:w-40">
                  <div className="aspect-[2/3] overflow-hidden rounded-xl border border-border bg-background">
                    {book.coverUrl && (
                      <img
                        src={book.coverUrl}
                        alt={`Cover of ${book.title}`}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                </Link>

                <div className="min-w-0 flex-1 rounded-xl border border-border bg-background/80 p-5 backdrop-blur">
                  <AccessBadge access={book.access} />
                  <h2 className="mt-2 font-heading text-2xl font-semibold sm:text-3xl">
                    {book.title}
                  </h2>
                  <p className="mt-1 text-sm text-muted">
                    {book.authors[0] ?? "Unknown author"}
                    {book.firstPublishYear ? ` · ${book.firstPublishYear}` : ""}
                  </p>
                  <p className="mt-3 line-clamp-4 text-sm leading-relaxed sm:line-clamp-3">
                    {book.description}
                  </p>
                  <Link
                    href={`/books/${book.id}`}
                    className="mt-4 inline-block rounded-full bg-accent px-5 py-2 text-sm font-medium text-accent-foreground"
                  >
                    View book
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="relative flex items-center justify-end gap-3 border-border px-5 py-2">
        <div className="flex">
          {books.map((item, i) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show book ${i + 1} of ${books.length}: ${item.title}`}
              aria-current={i === index}
              className="cursor-pointer p-2"
            >
              <span
                className={`block h-3 w-3 rounded-full border border-accent ${
                  i === index ? "bg-accent" : "bg-transparent"
                }`}
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}