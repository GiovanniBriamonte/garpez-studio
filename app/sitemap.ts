import type { MetadataRoute } from 'next';
import { PROJECTS } from '@/src/site/projects';
import { PRODUCTS } from '@/src/site/store';
import { SITE_URL } from '@/src/site/seo';

/* every page a visitor can land on; /api and the 404 stay out */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    '/',
    '/work',
    ...PROJECTS.map((p) => `/work/${p.slug}`),
    '/info',
    '/store',
    ...PRODUCTS.map((p) => `/store/${p.slug}`),
    '/tv',
    '/privacy',
  ];
  return paths.map((path) => ({ url: `${SITE_URL}${path === '/' ? '' : path}` }));
}
