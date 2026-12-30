import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { SITE_URL } from '../src/config/site.js';

const publicPaths = [
    '/',
    '/tools',
    '/about',
    '/dev',
    '/support',
    '/privacy',
    '/security',
    '/terms',
    '/license'
];

const toolsPath = fileURLToPath(new URL('../src/data/toolsData.js', import.meta.url));
const runnersPath = fileURLToPath(new URL('../src/features/tools/runners/index.js', import.meta.url));
const [toolsSource, runnersSource] = await Promise.all([
    readFile(toolsPath, 'utf8'),
    readFile(runnersPath, 'utf8')
]);
const toolIds = [...toolsSource.matchAll(/\bid:\s*'([^']+)'/g)].map((match) => match[1]);
const runnerIds = new Set([...runnersSource.matchAll(/'([^']+)':\s*lazy\(/g)].map((match) => match[1]));
const toolPaths = toolIds.filter((id) => runnerIds.has(id)).map((id) => `/tools/${id}`);

const urls = [...new Set([...publicPaths, ...toolPaths])]
    .map((route) => `  <url><loc>${new URL(route, SITE_URL).href}</loc></url>`)
    .join('\n');

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
const outputPath = fileURLToPath(new URL('../public/sitemap.xml', import.meta.url));

await writeFile(path.resolve(outputPath), sitemap, 'utf8');
console.log(`Generated sitemap with ${new Set([...publicPaths, ...toolPaths]).size} URLs.`);
