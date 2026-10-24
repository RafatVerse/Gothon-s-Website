/**
 * Production Sitemap Generator for Gothon
 * Generates public/sitemap.xml using the confirmed canonical domain.
 * Usage: node scripts/generate-sitemap.js https://your-domain.com
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const confirmedDomain = process.argv[2] || process.env.VITE_SITE_URL || process.env.SITE_URL;

if (!confirmedDomain) {
  console.error('Error: Please provide your confirmed production domain as an argument or in VITE_SITE_URL.');
  console.error('Example: node scripts/generate-sitemap.js https://gothon.agency');
  process.exit(1);
}

const cleanDomain = confirmedDomain.replace(/\/+$/, '');

// Confirmed, indexable public routes that actually exist (excluding /admin, drafts, and 404s)
const publicRoutes = [
  '/',
  '/about',
  '/engagement',
  '/contact',
];

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${publicRoutes
  .map(
    (route) => `  <url>
    <loc>${cleanDomain}${route}</loc>
    <changefreq>monthly</changefreq>
    <priority>${route === '/' ? '1.0' : '0.8'}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

const outputPath = path.resolve(__dirname, '../public/sitemap.xml');
fs.writeFileSync(outputPath, sitemapXml.trim() + '\n', 'utf-8');
console.log(`Successfully generated valid sitemap.xml for ${cleanDomain} at ${outputPath}`);
