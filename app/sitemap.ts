import type { MetadataRoute } from 'next';
import { site } from '@/lib/site';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    { path: '/', priority: 1 },
    { path: '/services/', priority: 0.9 },
    { path: '/products/', priority: 0.8 },
    { path: '/about/', priority: 0.7 },
    { path: '/careers/', priority: 0.6 },
    { path: '/contact/', priority: 0.8 },
    { path: '/legal/', priority: 0.3 }
  ];
  return pages.map(p => ({ url: `${site.url}${p.path}`, lastModified: new Date(), changeFrequency: 'monthly', priority: p.priority }));
}
