export const prerender = true;

import { siteOrigin } from '$lib/site/config.js';
import { navigationLinks } from '$lib/site/navigation.js';
import { posts } from '$lib/content/blog.js';
import { references } from '$lib/content/references.js';

/**
 * Sitemap XML — 自动扫描所有页面和博客
 */
export function GET() {
  const urls = ['/', ...[...navigationLinks, ...posts, ...references].map(({ href }) => href)];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((path) => `  <url><loc>${siteOrigin}${path}</loc></url>`).join('\n')}
</urlset>
`;

  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
}
