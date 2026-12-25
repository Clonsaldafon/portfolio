/** Resolve configured links consistently in Vite's browser and server build.
 *  @param {string} url
 *  @returns {string | undefined}
 */
export function safeUrl(url) {
  if (!url || /[\u0000-\u0020]/.test(url)) return;
  if (/^https?:\/\//i.test(url)) {
    try { if (new URL(url).hostname) return url; } catch {}
    return;
  }
  if (/^(mailto:|tel:).+/i.test(url)) return url;
  if (/^(\/\/|[a-z][a-z\d+.-]*:|\\)/i.test(url)) return;
  const relative = url.replace(/^\.\//, '').replace(/^\//, '');
  try {
    const parts = relative.split(/[?#]/, 1)[0].split('/').map(decodeURIComponent);
    if (!parts[0] || parts.some(p => p === '.' || p === '..' || /[\\/]/.test(p))) return;
  } catch { return; }
  // Vite's SSR BASE_URL can be "/" even when the static client base is "./".
  // A relative URL is intentional for the single-page GitHub Pages deployment.
  const path = './' + relative;
  // The standalone export maps bundled files to local blob URLs.
  return globalThis.__portfolioMedia?.get(path) ?? path;
}
