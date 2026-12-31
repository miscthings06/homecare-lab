import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { categories, checked } from './src/data/appliances.mjs';
import { readFileSync } from 'node:fs';

// Substantive changes only: guide rewrite 8d3a9de, calculator price review 18b334a.
// Update individual paths on later revisions; never use the build clock.
const guides = JSON.parse(readFileSync(new URL('./docs/guide-depth-revisions.json', import.meta.url), 'utf8'));
const modified = new Map(guides.map(({ path }) => [
  path.replace(/^src\/pages/, '').replace(/\.astro$/, '/'), '2026-12-20',
]));
modified.set('/calculator/water-purifier/', '2026-12-21');
modified.set('/rental/', '2026-12-27');
for (const {slug} of categories) modified.set('/calculator/'+slug+'/', checked);
for (const page of ['about', 'contact', 'privacy', 'terms', 'affiliate-disclosure', 'disclaimer', 'sitemap']) {
  modified.set(`/${page}/`, '2026-12-21');
}

modified.set('/privacy/', '2026-12-31');
modified.set('/', '2026-12-31');

export default defineConfig({
  site: 'https://www.homecare-lab.co.kr',
  integrations: [sitemap({
    serialize(item) {
      const lastmod = modified.get(new URL(item.url).pathname);
      return lastmod ? { ...item, lastmod } : item;
    },
    filter: (page) => !new URL(page).pathname.startsWith('/newsletter/') && ![
      'https://www.homecare-lab.co.kr/jeolryak/tv-jeongi/',
      'https://www.homecare-lab.co.kr/jeolryak/naengjangg-jeongi/',
      'https://www.homecare-lab.co.kr/jeolryak/saetakgi-jeongi/',
      'https://www.homecare-lab.co.kr/jeolryak/gonggi-jeongi/',
      'https://www.homecare-lab.co.kr/jeolryak/jesiugi-jeongi/',
      'https://www.homecare-lab.co.kr/cheongso/cheongso-gyeonjeok-checklist/',
      'https://www.homecare-lab.co.kr/rental/rental-yakjeong/',
      'https://www.homecare-lab.co.kr/isa-junbi/internet-isa/',
    ].includes(page),
  })],
  output: 'static',
  vite: {
    build: {
      assetsInlineLimit: 0,
    }
  }
});
