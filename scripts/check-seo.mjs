import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const origin = 'https://serhatkumas.github.io';
const expectedHeadings = {
  '/': /^Serhat Kumas$/,
  '/about/': /about/i,
  '/services/': /services/i,
  '/projects/': /projects/i,
  '/experience/': /experience/i,
  '/ventures/': /ventures/i,
};
const sitemap = await readFile('dist/sitemap.xml', 'utf8');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);
assert.deepEqual(new Set(urls), new Set(Object.keys(expectedHeadings).map((path) => origin + path)));
assert.equal(urls.length, Object.keys(expectedHeadings).length);

const robots = await readFile('dist/robots.txt', 'utf8');
assert.match(robots, /^Allow: \/$/m);
assert.ok(robots.includes(`Sitemap: ${origin}/sitemap.xml`));
for (const crawler of ['OAI-SearchBot', 'Claude-SearchBot', 'PerplexityBot']) {
  assert.ok(robots.includes(`User-agent: ${crawler}\n`), `Missing search crawler rule for ${crawler}`);
}

const titles = new Set();
const descriptions = new Set();
for (const url of urls) {
  const { pathname } = new URL(url);
  const html = await readFile(join('dist', pathname.slice(1), 'index.html'), 'utf8');
  const [head, body] = html.split('</head>');
  const [, title] = head.match(/<title>([^<]+)<\/title>/);
  const [, description] = head.match(/name="description" content="([^"]+)"/);
  const [, heading] = body.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/);
  assert.match(heading, expectedHeadings[pathname]);
  assert.ok(body.includes(`data-prerendered-path="${pathname}"`));
  assert.ok(head.includes(`rel="canonical" href="${url}"`));
  assert.ok(head.includes(`property="og:url" content="${url}"`));
  assert.ok(head.includes('name="twitter:card" content="summary_large_image"'));
  assert.doesNotMatch(head, /noindex/i);

  const [, imageUrl] = head.match(/property="og:image" content="([^"]+)"/);
  assert.equal(new URL(imageUrl).origin, origin);
  await access(join('dist', new URL(imageUrl).pathname.slice(1)));

  const [, json] = head.match(/type="application\/ld\+json">([^<]+)<\/script>/);
  const { '@graph': graph } = JSON.parse(json);
  assert.ok(graph.some((node) => node.url === url && node['@id'] === `${url}#webpage`));
  const person = graph.find((node) => node['@type'] === 'Person');
  assert.equal(person?.name, 'Serhat Kumas');
  assert.equal(person?.alternateName, 'Serhat Kumaş');
  assert.equal(person?.url, origin + '/');
  if (pathname === '/about/') {
    assert.ok(graph.some((node) => node['@type'] === 'ProfilePage' && node.mainEntity['@id'] === person['@id']));
    assert.match(body, /Serhat Kumas is a solutions architect and AI engineer/);
  }
  if (pathname !== '/') {
    assert.ok(graph.some((node) => node['@type'] === 'BreadcrumbList'));
  }
  if (pathname === '/ventures/') {
    assert.match(body, /Gray Angle LLC/);
    assert.match(body, /CodeWaft/);
    assert.doesNotMatch(body, /Coming soon/);
    assert.ok(graph.some((node) => node['@type'] === 'ItemList' && node.itemListElement.length === 2));
  }

  assert.ok(!titles.has(title), `Duplicate title for ${url}`);
  assert.ok(!descriptions.has(description), `Duplicate description for ${url}`);
  titles.add(title);
  descriptions.add(description);
}

const notFound = await readFile('dist/404.html', 'utf8');
assert.match(notFound, /name="robots" content="noindex, follow"/);
assert.match(notFound, /data-prerendered-path="404"/);
assert.doesNotMatch(notFound, /rel="canonical"|location\.replace\(/);
console.log(`Verified SEO markup and prerendered content for ${urls.length} pages and the 404 page.`);
