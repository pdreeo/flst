import type { MetadataRoute } from 'next';
import { LATEST } from '@/lib/releases';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${SITE_URL}/`, lastModified: LATEST.date, changeFrequency: 'weekly', priority: 1 }];
}
