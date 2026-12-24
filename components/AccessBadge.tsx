import type { Access } from "@/lib/openlibrary";

const badge: Record<Access, { label: string; className: string }> = {
  free: { label: "Free", className: "bg-free text-free-foreground" },
  borrow: { label: "Borrow", className: "bg-borrow text-borrow-foreground" },
  none: { label: "Find it", className: "bg-find text-find-foreground" },
};

export default function AccessBadge({
  access,
  className = "",
}: {
  access: Access;
  className?: string;
}) {
  const status = badge[access];
  return (
    <span
      className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${status.className} ${className}`}
    >
      {status.label}
    </span>
  );
}