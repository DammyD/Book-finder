const BASE = "https://openlibrary.org";

export type Access = "free" | "borrow" | "none";

export type Book = {
    id: string; // e.g. "OL27448W"
    title: string;
    authors: string[];
    firstPublishYear?: number;
    coverUrl?: string;
    access: Access;
    openLibraryUrl: string;
};

type OpenLibraryDoc = {
    key: string;
    title?: string;
    author_name?: string[];
    first_publish_year?: number;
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
        coverUrl: doc.cover_i ? coverUrl(doc.cover_i) : undefined,
        access: toAccess(doc.ebook_access),
        openLibraryUrl: `${BASE}/works/${id}`,
    };
}

export async function searchBooks(query: string, limit = 20): Promise<Book[]> {
    const params = new URLSearchParams({
        q: query,
        fields: "key,title,author_name,first_publish_year,cover_i,ebook_access",
        limit: String(limit),
    });

    const res = await fetch(`${BASE}/search.json?${params}`, {
        headers: {
            "User-Agent": `BookFinder (${process.env.OPEN_LIBRARY_CONTACT ?? "contact not set"})`,
        },
    });
    if (!res.ok) throw new Error(`Open Library search failed with status ${res.status}`);

    const data = await res.json();
    return (data.docs as OpenLibraryDoc[]).flatMap((doc) => {
        const book = toBook(doc);
        return book ? [book] : [];
    });
}