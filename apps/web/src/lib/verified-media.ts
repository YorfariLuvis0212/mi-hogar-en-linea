type MediaAttribution = {
  src: string;
  alt: string;
  source: string;
  author?: string;
  license: string;
  licenseUrl?: string;
};
// Solo recursos locales con autorización documentada. Las URLs de los anunciantes requieren revisión.
const approved: ReadonlyMap<string, MediaAttribution> = new Map();
export function verifiedPhoto(url: string | null) {
  return url ? approved.get(url) : undefined;
}
