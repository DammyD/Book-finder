export type Store = {
  name: string;
  searchUrl: (term: string) => string;
};

export const stores: Store[] = [
  {
    name: "Roving Heights",
    searchUrl: (term) => `https://rhbooks.com.ng/?s=${term}&post_type=product`,
  },
  {
    name: "Vog and Wod Books & Gifts Shop",
    searchUrl: (term) => `https://vogandwodbooks.com/shop/?s=${term}&post_type=product`,
  },
  {
    name: "PAGE Book Connoisseurs",
    searchUrl: (term) => `https://pagebookstore.com/search?type=product&q=${term}`,
  },
  {
    name: "OUIDA",
    searchUrl: (term) => `https://ouidalagos.com/?s=${term}`,
  },
  {
    name: "Mindville Nigeria",
    searchUrl: (term) => `https://mindville.ng/shop/?q=${term}`,
  },
];

export function searchTerm(title: string): string {
  return title.split(/[:(]/)[0].trim() || title;
}

export function storeLinks(title: string): { name: string; url: string }[] {
  const term = encodeURIComponent(searchTerm(title));
  return stores.map((store) => ({ name: store.name, url: store.searchUrl(term) }));
}