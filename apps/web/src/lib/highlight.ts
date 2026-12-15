export type HighlightSegment = { text: string; match: boolean };

/**
 * Compara texto sin tildes ni mayúsculas. Sirve para filtrar y para buscar la
 * coincidencia que se resalta en las sugerencias.
 */
export function foldText(value: string): string {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

type Folded = { text: string; starts: number[]; ends: number[] };

/**
 * Como `foldText`, pero recuerda de qué caracteres originales viene cada letra.
 * Al quitar una tilde cambian los índices; el mapa permite resaltar la palabra
 * original completa (por ejemplo «Médano» al escribir «medano»).
 */
function foldWithMap(value: string): Folded {
  let text = "";
  const starts: number[] = [];
  const ends: number[] = [];
  let index = 0;
  for (const char of value) {
    const end = index + char.length;
    const base = foldText(char);
    for (let offset = 0; offset < base.length; offset += 1) {
      text += base[offset];
      starts.push(index);
      ends.push(end);
    }
    index = end;
  }
  return { text, starts, ends };
}

/** Devuelve el texto en tramos, marcando los que coinciden con la búsqueda. */
export function highlightSegments(
  value: string,
  query: string,
): HighlightSegment[] {
  if (!value) return [];
  const terms = [
    ...new Set(foldText(query).trim().split(/\s+/).filter(Boolean)),
  ];
  if (!terms.length) return [{ text: value, match: false }];

  const folded = foldWithMap(value);
  const ranges: [number, number][] = [];
  for (const term of terms) {
    let from = 0;
    while (from <= folded.text.length - term.length) {
      const index = folded.text.indexOf(term, from);
      if (index < 0) break;
      ranges.push([folded.starts[index], folded.ends[index + term.length - 1]]);
      from = index + term.length;
    }
  }
  if (!ranges.length) return [{ text: value, match: false }];

  ranges.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const merged: [number, number][] = [];
  for (const range of ranges) {
    const last = merged[merged.length - 1];
    if (last && range[0] <= last[1]) last[1] = Math.max(last[1], range[1]);
    else merged.push([range[0], range[1]]);
  }

  const segments: HighlightSegment[] = [];
  let cursor = 0;
  for (const [start, end] of merged) {
    if (start > cursor)
      segments.push({ text: value.slice(cursor, start), match: false });
    segments.push({ text: value.slice(start, end), match: true });
    cursor = end;
  }
  if (cursor < value.length)
    segments.push({ text: value.slice(cursor), match: false });
  return segments;
}
