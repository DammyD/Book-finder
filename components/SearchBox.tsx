export default function SearchBox() {
  return (
    <form action="/search" role="search" className="flex gap-2">
      <input
        type="search"
        name="q"
        placeholder="Search by title or author"
        aria-label="Search books"
        className="w-full rounded-full border border-border bg-surface px-4 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      />
      <button
        type="submit"
        className="cursor-pointer rounded-full bg-accent px-5 py-3 text-sm font-medium text-accent-foreground"
      >
        Search
      </button>
    </form>
  );
}