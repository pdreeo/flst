/**
 * Canonical origin used for metadata, sitemap and share images.
 * Set NEXT_PUBLIC_SITE_URL on the host once the domain is decided.
 * On Vercel the production domain is picked up automatically.
 */
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (vercel ? `https://${vercel}` : '') ||
  'http://localhost:3000'
).replace(/\/$/, '');

/** sub-path the site is served from (GitHub Pages project sites: /<repo>); empty at a domain root */
export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH || '').replace(/\/$/, '');

/** prefix a public/ file path with the base path */
export function asset(path: string) {
  return `${BASE_PATH}${path}`;
}
