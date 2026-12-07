import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

const outDir = 'dist';
const template = await readFile(join(outDir, 'index.html'), 'utf8');
const headSlot = /<!-- seo:start -->[\s\S]*?<!-- seo:end -->/;
const rootSlot = '<div id="root"></div>';

if (!headSlot.test(template) || !template.includes(rootSlot)) {
  throw new Error('The built HTML is missing a prerender slot.');
}

// Keep the temporary server entry inside the project so Node can resolve its dependencies.
const serverDir = await mkdtemp('dist-ssr-');
try {
  await build({
    build: {
      ssr: 'src/entry-server.tsx',
      outDir: serverDir,
      copyPublicDir: false,
    },
  });

  const { pages, siteUrl, renderPage } = await import(pathToFileURL(join(serverDir, 'entry-server.js')).href);

  async function writePage(file, page) {
    const { head, body } = renderPage(page);
    const html = template
      .replace(headSlot, () => head)
      .replace(rootSlot, () => `<div id="root" data-prerendered-path="${page?.path ?? '404'}">${body}</div>`);
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, html);
  }

  for (const page of pages) {
    await writePage(join(outDir, page.path.slice(1), 'index.html'), page);
  }
  await writePage(join(outDir, '404.html'));

  const entries = pages.map(({ path }) => `  <url><loc>${siteUrl}${path}</loc></url>`).join('\n');
  await writeFile(join(outDir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`);
  await writeFile(join(outDir, 'robots.txt'), `User-agent: OAI-SearchBot
User-agent: Claude-SearchBot
User-agent: PerplexityBot
Allow: /

User-agent: *
Allow: /
Sitemap: ${siteUrl}/sitemap.xml
`);

  console.log(`Prerendered ${pages.length} indexable pages and the 404 page.`);
} finally {
  await rm(serverDir, { recursive: true, force: true });
}
