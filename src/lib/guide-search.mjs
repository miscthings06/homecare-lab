// Local-only title/section search. This does not submit or persist a query.
export const normalizeGuideText = value => String(value).normalize('NFKC').toLocaleLowerCase('ko-KR').replace(/\s+/g, '');
export function matchesGuide(text, query) {
  const haystack = normalizeGuideText(text);
  const terms = String(query).trim().split(/[\s,]+/u).filter(Boolean);
  return terms.every(term => haystack.includes(normalizeGuideText(term)));
}
