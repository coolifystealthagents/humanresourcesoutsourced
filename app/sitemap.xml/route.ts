import { publishedSlugs } from "../services/published-service-data";
import * as data from '../data';
import { fleetServices, allResearchPosts, postsPerPage } from '../fleet-data';

export function GET() {
  const siteData = data as typeof data & { blogPosts?: readonly { slug: string; published?: string; updated?: string }[] };
  const base = `https://${siteData.site.domain.toLowerCase()}`;
  const blogs: readonly { slug: string; published?: string; updated?: string }[] = siteData.blogPosts ?? [];
  const pageCount = Math.max(1, Math.ceil(blogs.length / postsPerPage));
  const serviceSlugs = new Set([
    ...siteData.services.map((service) => service.slug),
    ...fleetServices.map((service) => service.slug)
  ]);
  const paths = [
    '/',
    '/services',
    '/blog',
    '/research',
    '/contact-us',
    '/privacy',
    '/terms',
    '/cancellation-policy',
    ...publishedSlugs.map((slug) => `/services/${slug}`),
    ...Array.from(serviceSlugs, (slug) => `/services/${slug}`),
    ...Array.from({ length: Math.max(0, pageCount - 1) }, (_, index) => `/blog/page/${index + 2}`),
  ];
  const body = paths
    .map((path) => `<url><loc>${path === '/' ? base : `${base}${path}`}</loc></url>`)
    .join('') + blogs.map((blog) => {
      const lastModified = typeof blog.updated === 'string' ? blog.updated : ('published' in blog && typeof blog.published === 'string' ? blog.published : undefined);
      const path = `/blog/${blog.slug}`;
      return `<url><loc>${base}${path}</loc>${lastModified ? `<lastmod>${lastModified}</lastmod>` : ''}</url>`;
    }).join('') + allResearchPosts.map((post) => {
      const path = `/research/${post.slug}`;
      const lastModified = post.modified ?? post.published;
      return `<url><loc>${base}${path}</loc><lastmod>${lastModified}</lastmod></url>`;
    }).join('');

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</urlset>`,
    { headers: { 'content-type': 'application/xml' } }
  );
}
