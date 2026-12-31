import { cacheLife } from "next/cache";
import {
  getDescription,
  getTrending,
  searchBooks,
  searchBooksPage,
  type Book,
  type TrendingPeriod,
} from "@/lib/openlibrary"; 

export const PAGE_SIZE = 24;

const RECENT_FROM = 1995;
const RECENT_TO = 2025;

const MIXED = `(ebook_access:public OR (ebook_access:borrowable AND first_publish_year:[${RECENT_FROM} TO ${RECENT_TO}]))`;

const SELF_DEVELOPMENT =
  '(subject:"self-help" OR subject:"self-actualization" OR subject:"motivation (psychology)" OR subject:success OR subject:"personal development")';

export type Section = {
  id: string;
  title: string;
  subtitle?: string;
  query: string;
  sort?: string;
  home?: boolean;
  filterable?: boolean;
  genre?: boolean;
};

export const sections: Section[] = [
  {
    id: "trending",
    title: "Trending now",
    subtitle: "What readers on Open Library are opening right now",
    query: "trending_score_hourly_sum:[1 TO *] AND readinglog_count:[4 TO *] AND language:eng",
    sort: "trending",
    filterable: true,
  },
  {
    id: "staff-picks",
    title: "Books we love",
    subtitle: "Open Library staff picks",
    query: "subject_key:open_library_staff_picks AND language:eng",
    sort: "random.daily",
    filterable: true,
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
    subtitle:
      "Free collections, mostly from the early 1900s and older, so expect dated language and views",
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
    subtitle: "Free classics and recent reads you can borrow",
    query: `subject:romance AND language:eng AND readinglog_count:[5 TO *] AND ${MIXED}`,
    sort: "random.daily",
  },
  {
    id: "self-development",
    title: "Self-development",
    subtitle: "Free classics and recent reads you can borrow",
    query: `${SELF_DEVELOPMENT} AND language:eng AND ${MIXED}`,
    sort: "random.daily",
  },
  {
    id: "free-to-read",
    title: "Free to read",
    subtitle: "Books that open straight away on Open Library, no account needed",
    query: "ebook_access:public AND language:eng AND readinglog_count:[5 TO *]",
    sort: "random.daily",
    home: false,
  },
  {
    id: "genre-fiction",
    title: "Fiction",
    subtitle: "Free classics and recent reads you can borrow",
    query: `subject:fiction AND language:eng AND readinglog_count:[5 TO *] AND ${MIXED}`,
    sort: "random.daily",
    home: false,
    filterable: true,
    genre: true,
  },
  {
    id: "genre-african-literature",
    title: "African literature",
    subtitle:
      "Includes older books by European authors and some literary criticism, so read the description first",
    query: '(subject:"african literature" OR subject:"african fiction") AND language:eng',
    sort: "random.daily",
    home: false,
    filterable: true,
    genre: true,
  },
  {
    id: "genre-romance",
    title: "Romance",
    subtitle: "Free classics and recent reads you can borrow",
    query: `subject:romance AND language:eng AND readinglog_count:[5 TO *] AND ${MIXED}`,
    sort: "random.daily",
    home: false,
    filterable: true,
    genre: true,
  },
  {
    id: "genre-self-development",
    title: "Self-development",
    subtitle: "Free classics and recent reads you can borrow",
    query: `${SELF_DEVELOPMENT} AND language:eng AND ${MIXED}`,
    sort: "random.daily",
    home: false,
    filterable: true,
    genre: true,
  },
  {
    id: "genre-biography",
    title: "Biography",
    subtitle: "Free classics and recent reads you can borrow",
    query: `subject:biography AND language:eng AND readinglog_count:[5 TO *] AND ${MIXED}`,
    sort: "random.daily",
    home: false,
    filterable: true,
    genre: true,
  },
  {
    id: "genre-history",
    title: "History",
    subtitle: "Free classics and recent reads you can borrow",
    query: `subject:history AND language:eng AND readinglog_count:[5 TO *] AND ${MIXED}`,
    sort: "random.daily",
    home: false,
    filterable: true,
    genre: true,
  },
  {
    id: "genre-business",
    title: "Business",
    subtitle: "Free classics and recent reads you can borrow",
    query: `subject:business AND language:eng AND readinglog_count:[5 TO *] AND ${MIXED}`,
    sort: "random.daily",
    home: false,
    filterable: true,
    genre: true,
  },
  {
    id: "genre-short-stories",
    title: "Short stories",
    subtitle: "Free classics and recent reads you can borrow",
    query: `subject:"short stories" AND language:eng AND ${MIXED}`,
    sort: "random.daily",
    home: false,
    filterable: true,
    genre: true,
  },
  {
    id: "genre-folklore",
    title: "Folklore",
    subtitle: "Free collections and books you can borrow",
    query: "subject:folklore AND language:eng",
    sort: "random.daily",
    home: false,
    filterable: true,
    genre: true,
  },
  {
    id: "genre-poetry",
    title: "Poetry",
    subtitle: "Free classics and recent reads you can borrow",
    query: `subject:poetry AND language:eng AND readinglog_count:[5 TO *] AND ${MIXED}`,
    sort: "random.daily",
    home: false,
    filterable: true,
    genre: true,
  },
  {
    id: "borrow",
    title: "Borrow",
    subtitle: "Free to borrow with an Open Library account, and availability can vary",
    query: "ebook_access:borrowable AND language:eng AND readinglog_count:[20 TO *]",
    sort: "random.daily",
    home: false,
  },
];

export function getSection(id: string): Section | undefined {
  return sections.find((section) => section.id === id);
}

export type LoadedRow = {
  id: string;
  title: string;
  subtitle?: string;
  books: Book[];
};

export async function getHomeRows(): Promise<LoadedRow[]> {
  "use cache";
  cacheLife("hours");

  const loaded: LoadedRow[] = [];
  for (const section of sections.filter((s) => s.home !== false)) {
    let books: Book[] = [];
    try {
      books = await searchBooks(section.query, 18, section.sort ?? "");
    } catch (error) {
      console.error("Shelf failed to load:", section.id, error);
      books = [];
    }
    loaded.push({
      id: section.id,
      title: section.title,
      subtitle: section.subtitle,
      books,
    });
    await new Promise((resolve) => setTimeout(resolve, 400));
  }

  if (loaded.every((row) => row.books.length === 0)) {
    throw new Error("No shelves could be loaded");
  }
  return loaded;
}

export async function getSectionPage(
  id: string,
  page: number,
  access: "all" | "free" | "borrow",
): Promise<{ books: Book[]; total: number }> {
  "use cache";
  cacheLife("hours");

  const section = getSection(id);
  if (!section) return { books: [], total: 0 };

  let query = section.query;
  if (access === "free") query += " AND ebook_access:public";
  if (access === "borrow") query += " AND ebook_access:borrowable";

  return searchBooksPage(query, { limit: PAGE_SIZE, sort: section.sort, page });
}

export type FeaturedBook = Book & { description: string };

export async function getFeaturedBooks(): Promise<FeaturedBook[]> {
  "use cache";
  cacheLife("hours");

  const candidates = await searchBooks(
    "trending_score_hourly_sum:[1 TO *] AND readinglog_count:[4 TO *] AND language:eng",
    30,
    "trending",
  );

  const featured: FeaturedBook[] = [];
  for (const book of candidates) {
    if (featured.length >= 6) break;
    if (!book.coverUrl) continue;

    const description = await getDescription(book.id);
    if (description && description.length > 80) {
      featured.push({ ...book, description });
    }
    await new Promise((resolve) => setTimeout(resolve, 900));
  }

  if (featured.length === 0) throw new Error("No featured books could be loaded");
  return featured;
}

export async function getTopTen(period: TrendingPeriod): Promise<Book[]> {
  "use cache";
  cacheLife("hours");

  return getTrending(period, 10);
}