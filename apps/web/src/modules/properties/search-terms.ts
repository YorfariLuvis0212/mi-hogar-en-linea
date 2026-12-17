export function propertySearchTerms(query: string) {
  return [
    ...new Set(
      query
        .slice(0, 100)
        .normalize("NFD")
        .replace(/\p{M}/gu, "")
        .toLowerCase()
        .match(/[a-z0-9]+/g) ?? [],
    ),
  ];
}

export type PropertySuggestion = {
  id: string;
  title: string;
  neighborhood: string;
  price: string;
  coverUrl: string | null;
  href: string;
};
