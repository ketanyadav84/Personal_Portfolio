// Runs after `vite build`. For every page (home, each tab, each blog article) it writes
// a static HTML file with the page's own title, description, canonical URL, social tags,
// structured data and fully rendered content, then writes sitemap.xml and robots.txt.
// Search engines and LinkedIn/WhatsApp link previews read these files directly.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const dist = path.join(root, 'dist');
const ssrEntry = path.join(root, 'dist-ssr', 'entry-server.js');

const { render, allRoutes, metaForRoute, headTags, pathForRoute, SITE_URL } = await import(
  pathToFileURL(ssrEntry).href
);

const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
if (!template.includes('<!--app-head-->') || !template.includes('<div id="root"></div>')) {
  throw new Error('index.html is missing the <!--app-head--> marker or empty #root div');
}

const today = new Date().toISOString().slice(0, 10);
const urls = [];

for (const route of allRoutes()) {
  const urlPath = pathForRoute(route);
  const meta = metaForRoute(route);
  const appHtml = render(urlPath);
  const html = template
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace('<!--app-head-->', headTags(meta))
    .replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);

  // "/" -> dist/index.html, "/blog" -> dist/blog.html, "/blog/x" -> dist/blog/x.html
  // (Cloudflare serves /blog/x from blog/x.html with no trailing-slash redirect.)
  const file = urlPath === '/' ? 'index.html' : `${urlPath.slice(1)}.html`;
  const out = path.join(dist, file);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);

  urls.push({
    loc: `${SITE_URL}${urlPath === '/' ? '/' : urlPath}`,
    lastmod: meta.article?.published ?? today,
    priority: urlPath === '/' ? '1.0' : route.postSlug ? '0.8' : '0.7',
  });
  console.log(`prerendered ${urlPath} -> dist/${file}`);
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map((u) => `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod><priority>${u.priority}</priority></url>`)
  .join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(dist, 'sitemap.xml'), sitemap);

fs.writeFileSync(
  path.join(dist, 'robots.txt'),
  `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE_URL}/sitemap.xml\n`
);

fs.rmSync(path.join(root, 'dist-ssr'), { recursive: true, force: true });
console.log(`wrote sitemap.xml (${urls.length} URLs) and robots.txt`);
