/** Build-time navigation only: content stays in each original Astro article. */
export function plainHeading(value = '') {
  const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', middot: '·', ndash: '–', mdash: '—', times: '×', rarr: '→' };
  return value.replace(/<[^>]*>/g, ' ').replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (match, entity) => {
    if (entity[0] !== '#') return entities[entity.toLowerCase()] ?? match;
    const code = entity[1].toLowerCase() === 'x' ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10);
    return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match;
  }).replace(/\s+/g, ' ').trim();
}

export function articleOutline(source = '') {
  const headings = [...source.matchAll(/<h2\b([^>]*)>([\s\S]*?)<\/h2>/g)].map((match) => ({
    id: match[1].match(/\bid\s*=\s*["']([^"']+)["']/)?.[1],
    label: plainHeading(match[2]),
    start: match.index,
    end: match.index + match[0].length,
  })).filter((heading) => heading.id && heading.label);
  const findSection = (pattern) => headings.find((heading, index) => pattern.test(source.slice(heading.end, headings[index + 1]?.start ?? source.length)));
  return {
    headings,
    firstTable: findSection(/<table\b/),
    firstChecklist: findSection(/<(?:ul|ol)\b[^>]*class=["'][^"']*\bchecklist\b/)
      ?? headings.find((heading) => /체크리스트|확인표|기록표|확인할|질문/.test(heading.label))
      ?? findSection(/<(?:ul|ol)\b/),
  };
}

export function articleHref(path) {
  return path.replace(/^.*\/pages\//, '/').replace(/\.astro$/, '/');
}

export function contextualArticles(sources, currentHref, limit = 3) {
  const entries = Object.entries(sources).filter(([path]) => !path.endsWith('/index.astro')).map(([path, source]) => ({
    href: articleHref(path),
    title: plainHeading(String(source).match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? ''),
    source: String(source),
  }));
  const current = entries.find((entry) => entry.href === currentHref);
  if (!current) return [];
  const category = currentHref.split('/')[1];
  const alreadyLinked = new Set([...current.source.matchAll(/href=["'](\/[^"'#?]+)["']/g)].map((match) => match[1]));
  const words = [...new Set(current.title.match(/[가-힣A-Za-z]{2,}/g) ?? [])];
  return entries.filter((entry) => entry.href !== currentHref && entry.href.split('/')[1] === category && entry.title && !alreadyLinked.has(entry.href))
    .map((entry) => ({ ...entry, score: words.reduce((sum, word) => sum + (entry.title.includes(word) ? word.length : 0), 0) }))
    .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title, 'ko'))
    .slice(0, limit)
    .map(({ href, title }) => ({ href, title }));
}
