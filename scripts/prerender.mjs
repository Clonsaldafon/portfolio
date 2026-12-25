// Populate the static HTML with complete content for crawlers and no-JS readers.
import { readFile, writeFile, rm } from 'node:fs/promises';
const { render } = await import('../.ssr-build/entry-server.js');
const html = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
if (!html.includes('<div id="root"></div>')) throw new Error('Missing prerender insertion point');
await writeFile(new URL('../dist/index.html', import.meta.url), html.replace('<div id="root"></div>', () => `<div id="root">${render()}</div>`));
await rm(new URL('../.ssr-build/', import.meta.url), { recursive: true, force: true });
console.log('Prerendered portfolio in dist/index.html');
