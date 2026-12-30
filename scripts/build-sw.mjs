// Writes dist/sw.js after `expo export`, so the web app opens without a connection.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve('dist');
const files = readdirSync(root, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => path.relative(root, path.join(entry.parentPath, entry.name)).split(path.sep).join('/'))
  // Skip route patterns, duplicates from route groups, and files the app never loads itself.
  .filter((file) => !/[[(+]|\.map$|^sw\.js$|^_sitemap|(^|\/)\./.test(file))
  .sort();
const hash = createHash('sha256');
for (const file of files) hash.update(file).update(readFileSync(path.join(root, file)));
// The host serves pages without .html and redirects the rest, and a cached redirect cannot be shown.
const urls = files.map((file) => `/${file}`.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, ''));

writeFileSync(
  path.join(root, 'sw.js'),
  `const CACHE = 'gymflow-${hash.digest('hex').slice(0, 12)}';
const FILES = new Set(${JSON.stringify(urls)});

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll([...FILES])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter((name) => name !== CACHE).map((name) => caches.delete(name))))
      .then(() => self.clients.claim()),
  );
});

// Pages come from the network when it answers, so updates show at once.
async function page(request, pathname) {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 4000);
  try {
    return await fetch(request, { signal: abort.signal });
  } catch {
    const cache = await caches.open(CACHE);
    return (await cache.match(FILES.has(pathname) ? pathname : '/')) ?? Response.error();
  } finally {
    clearTimeout(timer);
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin) return;
  if (request.mode === 'navigate') event.respondWith(page(request, url.pathname));
  else if (FILES.has(url.pathname)) event.respondWith(caches.match(url.pathname).then((hit) => hit ?? fetch(request)));
});
`,
);
console.log(`sw.js: ${urls.length} files`);
