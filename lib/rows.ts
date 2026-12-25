import { cacheLife } from "next/cache";
import { searchBooks, type Book } from "@/lib/openlibrary";

type RowConfig = {
  id: string;
  title: string;
  subtitle?: string;
  query: string;
  sort?: string;
  limit?: number;
};

export type LoadedRow = {
  id: string;
  title: string;
  subtitle?: string;
  books: Book[];
};

const homeRows: RowConfig[] = [
  {
    id: "trending",
    title: "Trending now",
    subtitle: "What readers on Open Library are opening right now",
    query: "trending_score_hourly_sum:[1 TO *] AND readinglog_count:[4 TO *] AND language:eng",
    sort: "trending",
  },
  {
    id: "staff-picks",
    title: "Books we love",
    subtitle: "Open Library staff picks",
    query: "subject_key:open_library_staff_picks AND language:eng",
    sort: "random.daily",
  },
  {
    id: "free-classics",
    title: "Free classics",
    subtitle: "Free to read, right now",
    query: "ebook_access:public AND subject:fiction AND language:eng",
    sort: "random.daily",
  },
  {
    id: "african-folktales",
    title: "African folktales",
    subtitle: "Free collections, mostly from the early 1900s and older, so expect dated language and views",
    query: "subject:folklore AND subject:africa AND ebook_access:public",
  },
  {
    id: "african-fiction",
    title: "African fiction",
    subtitle: "Borrow these with a free Open Library account",
    query: 'subject:"african fiction" AND ebook_access:borrowable',
    sort: "random.daily",
  },
  {
    id: "romance",
    title: "Romance",
    subtitle: "Free to read",
    query: "subject:romance AND ebook_access:public AND language:eng",
    sort: "random.daily",
  },
  {
    id: "self-development",
    title: "Self-development",
    subtitle: "Borrow these with a free Open Library account",
    query: 'subject:"self-help" AND ebook_access:borrowable AND language:eng',
    sort: "random.daily",
  },
];

export async function getHomeRows(): Promise<LoadedRow[]> {
  "use cache";
  cacheLife("hours");

  const loaded: LoadedRow[] = [];
  for (const row of homeRows) {
    let books: Book[] = [];
    try {
      books = await searchBooks(row.query, row.limit ?? 18, row.sort ?? "");
    } catch {
      books = [];
    }
    loaded.push({ id: row.id, title: row.title, subtitle: row.subtitle, books });
    await new Promise((resolve) => setTimeout(resolve, 400));
  }
  return loaded;
}