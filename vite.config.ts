import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import content from './src/content.json' with { type: 'json' };

const esc = (s: string) => s.replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c] ?? c));
const root = content.seo.siteUrl ? content.seo.siteUrl.replace(/\/$/, '') + '/' : '';
const image = root ? new URL(content.seo.image, root).href : './' + content.seo.image;

export default defineConfig({
  base: './',
  plugins: [
    react(),
    {
      name: 'portfolio-meta',
      transformIndexHtml(html) {
        return html
          .replaceAll('__TITLE__', esc(content.seo.title))
          .replaceAll('__DESCRIPTION__', esc(content.seo.description))
          .replaceAll('__IMAGE__', esc(image))
          .replaceAll('__SITE_META__', root ? `<link rel="canonical" href="${esc(root)}"><meta property="og:url" content="${esc(root)}">` : '');
      }
    }
  ]
});
