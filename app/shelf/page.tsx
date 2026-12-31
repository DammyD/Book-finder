import ShelfList from "@/components/ShelfList";

export default function ShelfPage() {
  return (
    <main className="mx-auto w-full max-w-6xl p-4">
      <h1 className="mt-4 font-heading text-3xl font-semibold">My shelf</h1>
      <p className="mt-1 text-muted">
        Books you saved. They are kept in this browser only, so they will not follow you to another
        device, and clearing your browser data removes them.
      </p>
      <ShelfList />
    </main>
  );
}