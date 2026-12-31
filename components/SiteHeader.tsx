import Link from "next/link";
import SearchBox from "@/components/SearchBox";
import ThemeToggle from "@/components/ThemeToggle";
import { siteName } from "@/lib/site";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/browse/free-to-read", label: "Free to read" },
  { href: "/browse/borrow", label: "Borrow" },
  { href: "/browse/african-folktales", label: "African folktales" },
  { href: "/genres", label: "Genres" },
  { href: "/explore", label: "Explore" },
  { href: "/shelf", label: "My shelf" },
];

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
      <nav aria-label="Main" className="mx-auto w-full max-w-6xl px-4 pb-3">
        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="hover:text-accent hover:underline">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}