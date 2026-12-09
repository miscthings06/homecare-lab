import { plainHeading } from './article-navigation.mjs';

export const EDITORIAL_BYLINE = '홈케어랩 편집';

function originalDate(value) {
  const match = /^(\d{4})년\s*(\d{1,2})월\s*(\d{1,2})일$/.exec(value);
  if (!match) return '';
  const iso = `${match[1]}-${match[2].padStart(2, '0')}-${match[3].padStart(2, '0')}`;
  const parsed = new Date(iso);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === iso ? iso : '';
}

/** Only read attribution that is rendered for the reader. No guessed timestamps or update dates. */
export function blogPosting({ source = '', canonical, image, description }) {
  const card = source.match(/<ArticleInfoCard\b[\s\S]*?\/>/)?.[0];
  const datePublished = originalDate(card?.match(/\bpublishDate="([^"]+)"/)?.[1] ?? '');
  const headline = plainHeading(source.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '');
  const byline = plainHeading(card?.match(/\bauthor="([^"]+)"/)?.[1] ?? EDITORIAL_BYLINE);
  if (!datePublished || !headline || !byline) return null;
  const author = byline === EDITORIAL_BYLINE
    ? { '@type': 'Organization', name: byline, url: new URL('/about/', canonical).href }
    : { '@type': 'Person', name: byline };

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${canonical}#article`,
    mainEntityOfPage: canonical,
    headline,
    description,
    inLanguage: 'ko-KR',
    datePublished,
    author,
    ...(image ? { image } : {}),
  };
}
