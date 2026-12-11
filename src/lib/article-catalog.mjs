import { plainHeading } from './article-navigation.mjs';

export const articleTopics = [
  { key: '/rental/', href: '/rental/', label: '가전렌탈' },
  { key: '/cheongso/', href: '/cheongso/', label: '청소비용' },
  { key: '/isa-junbi/', href: '/isa-junbi/', label: '이사준비' },
  { key: '/jeolryak/', href: '/jeolryak/', label: '생활비 절감' },
  { key: '/general/', href: '/guides/', label: '통합 가이드' },
];

function isoDate(value = '') {
  const parts = value.match(/^(\d{4})년\s*(\d{1,2})월\s*(\d{1,2})일$/);
  return parts ? `${parts[1]}-${parts[2].padStart(2, '0')}-${parts[3].padStart(2, '0')}` : '';
}

/** Derive listing metadata from original articles; never invent freshness or popularity. */
export function buildArticleCatalog(sources) {
  return Object.entries(sources).filter(([path]) => !path.endsWith('/index.astro')).map(([path, raw]) => {
    const source = String(raw);
    const href = path.replace(/\\/g, '/').replace(/^.*\/pages\//, '/').replace(/^\.\//, '/').replace(/\.astro$/, '/');
    const title = plainHeading(source.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '');
    const lead = source.match(/<p\b[^>]*class=["'][^"']*\barticle-lead\b[^"']*["'][^>]*>([\s\S]*?)<\/p>/)?.[1]
      ?? source.match(/\bdescription="([^"]+)"/)?.[1] ?? '';
    const fullExcerpt = plainHeading(lead);
    const excerpt = fullExcerpt.length > 170 ? `${fullExcerpt.slice(0, 169).trimEnd()}…` : fullExcerpt;
    const topic = articleTopics.find(item => href.startsWith(item.key)) ?? articleTopics[4];
    const info = source.match(/<ArticleInfoCard\b[\s\S]*?\/>/)?.[0] ?? '';
    const publishDate = info.match(/\bpublishDate="([^"]+)"/)?.[1] ?? '';
    const publishTime = info.match(/\bpublishTime="([^"]+)"/)?.[1] ?? '';
    const meta = source.match(/<(?:p|div)\b[^>]*class=["'][^"']*\barticle-meta\b[^"']*["'][^>]*>([\s\S]*?)<\/(?:p|div)>/)?.[1] ?? '';
    const reviewDate = info.match(/\breviewDate="([^"]+)"/)?.[1]
      ?? plainHeading(meta).match(/검토:\s*(\d{4}년\s*\d{1,2}월\s*\d{1,2}일)/)?.[1] ?? '';
    const publishIso = isoDate(publishDate);
    const reviewIso = isoDate(reviewDate);
    const cover = source.match(/<Layout\b[^>]*\bcover="([^"]+)"/)?.[1] ?? '';
    const headings = [...source.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/g)].map(match => plainHeading(match[1]));
    return { href, title, excerpt, category: topic.key, categoryLabel: topic.label, categoryHref: topic.href,
      publishDate, publishIso, publishTime, reviewDate, reviewIso, cover, searchText: [title, fullExcerpt, ...headings].join(' '),
      image: cover, publishedAt: publishIso, reviewedAt: reviewIso };
  }).filter(article => article.title)
    .sort((a, b) => b.reviewIso.localeCompare(a.reviewIso) || b.publishIso.localeCompare(a.publishIso) || a.title.localeCompare(b.title, 'ko'));
}

/** Sort only by original publication metadata; never promote a review date. */
export function latestPublished(articles) {
  const partOfDay = { 오후: 2, 오전: 1 };
  return [...articles].sort((a, b) => b.publishIso.localeCompare(a.publishIso)
    || (partOfDay[b.publishTime] ?? 0) - (partOfDay[a.publishTime] ?? 0)
    || a.title.localeCompare(b.title, 'ko')
    || a.href.localeCompare(b.href));
}
