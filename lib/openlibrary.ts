const BASE = "https://openlibrary.org";
function requestHeaders() {
    return {
        "User-Agent": `BookFinder (${process.env.OPEN_LIBRARY_CONTACT ?? "contact not set"})`,
    };
}

export type Access = "free" | "borrow" | "none";

export type Book = {
    id: string; // e.g. "OL27448W"
    title: string;
    authors: string[];
    firstPublishYear?: number;
    editionCount?: number;
    coverUrl?: string;
    coverId?: number;
    access: Access;
    openLibraryUrl: string;
};

type OpenLibraryDoc = {
    key: string;
    title?: string;
    author_name?: string[];
    first_publish_year?: number;
    edition_count?: number;
    cover_i?: number;
    ebook_access?: string;
};

function toAccess(value?: string): Access {
    if (value === "public") return "free";
    if (value === "borrowable") return "borrow";
    return "none";
}

export function coverUrl(coverId: number, size: "S" | "M" | "L" = "M"): string {
    return `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg`;
}

function toBook(doc: OpenLibraryDoc): Book | undefined {
    if (!doc.title) return undefined;
    const id = doc.key.replace("/works/", "");
    return {
        id,
        title: doc.title,
        authors: doc.author_name ?? [],
        firstPublishYear: doc.first_publish_year,
        editionCount: doc.edition_count,
        coverUrl: doc.cover_i ? coverUrl(doc.cover_i) : undefined,
        coverId: doc.cover_i,
        access: toAccess(doc.ebook_access),
        openLibraryUrl: `${BASE}/works/${id}`,
    };
}

export async function searchBooksPage(
  query: string,
  options: { limit?: number; sort?: string; page?: number } = {},
): Promise<{ books: Book[]; total: number }> {
  const { limit = 20, sort = "", page = 1 } = options;

  const params = new URLSearchParams({
    q: query,
    fields: "key,title,author_name,first_publish_year,cover_i,ebook_access,edition_count",
    limit: String(limit),
  });
  if (sort) params.set("sort", sort);
  if (page > 1) params.set("page", String(page));

  const res = await fetch(`${BASE}/search.json?${params}`, { headers: requestHeaders() });
  if (!res.ok) throw new Error(`Open Library search failed with status ${res.status}`);

  const data = await res.json();
  const books = (data.docs as OpenLibraryDoc[]).flatMap((doc) => {
    const book = toBook(doc);
    return book ? [book] : [];
  });

  return { books: dedupeBooks(books), total: data.numFound ?? data.num_found ?? books.length };
}

export async function searchBooks(query: string, limit = 20, sort = ""): Promise<Book[]> {
  const { books } = await searchBooksPage(query, { limit, sort });
  return books;
}

export function cleanQuery(input: string): string {
    return input
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s'’]/gu, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 100);
}

const noiseWords = [
    "workbook",
    "journal",
    "notebook",
    "summary",
    "companion",
    "study guide",
    "analysis",
    "colouring",
    "coloring",
    "planner",
];

function normalizeText(text: string): string {
    return text
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

function scoreBook(book: Book, query: string): number {
    const q = normalizeText(query);
    const title = normalizeText(book.title);
    let score = 0;

    if (title === q) score += 100;
    else if (title.startsWith(q)) score += 60;
    else if (title.includes(q)) score += 30;

    const queryHasNoise = noiseWords.some((word) => q.includes(word));
    if (!queryHasNoise && noiseWords.some((word) => title.includes(word))) {
        score -= 80;
    }

    score += Math.min(book.editionCount ?? 0, 100) / 10;
    return score;
}

export function rankBooks(books: Book[], query: string): Book[] {
    return [...books].sort((a, b) => scoreBook(b, query) - scoreBook(a, query));
}

export type BookDetail = Book & {
  description?: string;
  subjects: string[];
};

type OpenLibraryWork = {
  description?: string | { value?: string };
  subjects?: string[];
};

function cleanDescription(raw?: string | { value?: string }): string | undefined {
  const text = typeof raw === "string" ? raw : raw?.value;
  if (!text) return undefined;
  const firstPart = text.split("----------")[0].trim();
  return firstPart.length > 0 ? firstPart : undefined;
}

export async function getBook(id: string): Promise<BookDetail | undefined> {
  if (!/^OL\d+W$/.test(id)) return undefined;

  const params = new URLSearchParams({
    q: `key:"/works/${id}"`,
    fields: "key,title,author_name,first_publish_year,cover_i,ebook_access,edition_count",
    limit: "1",
  });

  const [searchRes, workRes] = await Promise.all([
    fetch(`${BASE}/search.json?${params}`, { headers: requestHeaders() }),
    fetch(`${BASE}/works/${id}.json`, { headers: requestHeaders() }),
  ]);

  if (!searchRes.ok) throw new Error(`Open Library lookup failed with status ${searchRes.status}`);

  const searchData = await searchRes.json();
  const doc = (searchData.docs as OpenLibraryDoc[])[0];
  const book = doc ? toBook(doc) : undefined;
  if (!book) return undefined;

  let description: string | undefined;
  let subjects: string[] = [];
  if (workRes.ok) {
    const work = (await workRes.json()) as OpenLibraryWork;
    description = cleanDescription(work.description);
    subjects = (work.subjects ?? []).slice(0, 8);
  }

  return { ...book, description, subjects };
}

export async function getDescription(id: string): Promise<string | undefined> {
  if (!/^OL\d+W$/.test(id)) return undefined;

  const res = await fetch(`${BASE}/works/${id}.json`, { headers: requestHeaders() });
  if (!res.ok) return undefined;

  const work = (await res.json()) as OpenLibraryWork;
  return cleanDescription(work.description);
}

export type TrendingPeriod = "daily" | "weekly" | "monthly";

export async function getTrending(period: TrendingPeriod, limit = 10): Promise<Book[]> {
  const res = await fetch(`${BASE}/trending/${period}.json?limit=${limit}`, {
    headers: requestHeaders(),
  });
  if (!res.ok) throw new Error(`Open Library trending failed with status ${res.status}`);

  const data = await res.json();
  const books = ((data.works ?? []) as OpenLibraryDoc[]).flatMap((doc) => {
    const book = toBook(doc);
    return book ? [book] : [];
  });
  return dedupeBooks(books);
}

const accessRank: Record<Access, number> = { free: 2, borrow: 1, none: 0 };

function dedupeKey(book: Book): string | undefined {
  const author = book.authors[0];
  if (!author) return undefined;
  const title = normalizeText(book.title.replace(/&/g, " and ")).replace(/^the /, "");
  return `${title}|${normalizeText(author)}`;
}

function isBetter(candidate: Book, current: Book): boolean {
  if (accessRank[candidate.access] !== accessRank[current.access]) {
    return accessRank[candidate.access] > accessRank[current.access];
  }
  const candidateCover = candidate.coverId ? 1 : 0;
  const currentCover = current.coverId ? 1 : 0;
  if (candidateCover !== currentCover) return candidateCover > currentCover;
  return (candidate.editionCount ?? 0) > (current.editionCount ?? 0);
}

export function dedupeBooks(books: Book[]): Book[] {
  const positions = new Map<string, number>();
  const result: Book[] = [];

  for (const book of books) {
    const key = dedupeKey(book);
    if (!key) {
      result.push(book);
      continue;
    }
    const at = positions.get(key);
    if (at === undefined) {
      positions.set(key, result.length);
      result.push(book);
    } else if (isBetter(book, result[at])) {
      result[at] = book;
    }
  }
  return result;
}