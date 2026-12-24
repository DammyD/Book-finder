import Link from "next/link";
import SearchBox from "@/components/SearchBox";
import ThemeToggle from "@/components/ThemeToggle";
import { siteName } from "@/lib/site";

export default function SiteHeader() {
  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-3 p-4">
        <Link href="/" className="font-heading text-xl font-semibold text-accent">
          {siteName}
        </Link>
        <div className="order-3 w-full md:order-none md:ml-4 md:w-auto md:max-w-md md:flex-1">
          <SearchBox />
        </div>
        <div className="ml-auto">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}