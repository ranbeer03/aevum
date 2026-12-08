// Every page, from the same data the pages are built from.
import { commodities } from '../data/commodities.js';
import { site } from '../data/site.js';

const pages = ['/', '/about', '/commodities', ...commodities.map((c) => `/commodities/${c.slug}`), '/contact', '/privacy', '/terms'];

export function GET() {
  const urls = pages.map((p) => `<url><loc>${new URL(p, site.domain).href}</loc></url>`).join('');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
}
