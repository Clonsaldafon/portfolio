// Create a standalone HTML preview of the current production build.
// Use --embed for an independent copy with embedded videos and posters.
import { readFile, writeFile } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const root = dirname(dirname(fileURLToPath(import.meta.url)));
const dist = resolve(root, "dist");
const mimeFor = (path) =>
  path.endsWith(".woff")
    ? "font/woff"
    : path.endsWith(".woff2")
      ? "font/woff2"
      : path.endsWith(".svg")
        ? "image/svg+xml"
        : path.endsWith(".png")
          ? "image/png"
          : path.endsWith(".webp")
            ? "image/webp"
            : "application/octet-stream";
let html = await readFile(resolve(dist, "index.html"), "utf8");
function localPath(ref, base = dist) {
  const full = resolve(base, ref);
  if (!full.startsWith(dist + "/"))
    throw new Error("Asset outside dist: " + ref);
  return full;
}
const cssLinks = [
  ...html.matchAll(/<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g),
];
for (const [tag, ref] of cssLinks) {
  const path = localPath(ref);
  let css = await readFile(path, "utf8");
  for (const [url, file] of [...css.matchAll(/url\(["']?([^)"']+)["']?\)/g)]) {
    if (/^(data:|https?:|#)/.test(file)) continue;
    const asset = localPath(file, dirname(path));
    const buffer = await readFile(asset);
    css = css.replaceAll(
      url,
      `url("data:${mimeFor(asset)};base64,${buffer.toString("base64")}")`,
    );
  }
  html = html.replace(
    tag,
    () => "<style>" + css.replaceAll("</style", "<\\/style") + "</style>",
  );
}
const scripts = [
  ...html.matchAll(
    /<script[^>]*type="module"[^>]*src="([^"]+)"[^>]*><\/script>/g,
  ),
];
for (const [tag, ref] of scripts) {
  const js = await readFile(localPath(ref), "utf8");
  if (/\bimport\s*\(/.test(js) || /(^|\n)import\s+.+?from\s+['"]/.test(js))
    throw new Error("Dynamic or external imports require a served preview");
  html = html.replace(
    tag,
    () =>
      '<script type="module">' +
      js.replace(/<\/script/gi, "<\\/script") +
      "</script>",
  );
}
for (const [tag, ref] of [
  ...html.matchAll(/<link[^>]*rel="icon"[^>]*href="([^"]+)"[^>]*>/g),
]) {
  const path = localPath(ref);
  const buf = await readFile(path);
  html = html.replace(tag, () =>
    tag.replace(ref, `data:${mimeFor(path)};base64,${buf.toString("base64")}`),
  );
}
// Remove relative Open Graph image references from local preview to avoid stale preview metadata.
html = html.replace(
  /<meta (?:name|property)="(?:twitter|og):image(?::\w+)?"[^>]*>\s*/g,
  "",
);
// Keep a single binary payload per asset, shared by the SSR markup and React.
const embed = process.argv.includes("--embed");
const variant = process.env.PORTFOLIO_VIDEO_DIR;
const paths = new Set(
  [...html.matchAll(/(?:src|poster|href)="(\.\/media\/[^"]+)"/g)].map(
    (m) => m[1],
  ),
);
const assets = [];
for (const path of paths) {
  if (!embed) {
    // Keep the in-folder preview small. The public folder must stay alongside it.
    assets.push([path, "./public/" + path.slice(2)]);
    continue;
  }
  const isMP4 = path.endsWith(".mp4");
  const fullPath = localPath(path);
  const file =
    isMP4 && variant
      ? resolve(variant, path.slice("./media/".length))
      : fullPath;
  const bytes = await readFile(file);
  const mime = isMP4
    ? "video/mp4"
    : path.endsWith(".webm")
      ? "video/webm"
      : path.endsWith(".vtt")
        ? "text/vtt"
        : /\.jpe?g$/i.test(path)
          ? "image/jpeg"
          : mimeFor(path);
  assets.push([path, bytes.toString("base64"), mime]);
}
html = html.replace(
  / (src|poster|href)="(\.\/media\/[^"]+)"/g,
  ' data-local-$1="$2"',
);
function bindMedia(entries) {
  const urls = new Map();
  for (const [path, raw, mime] of entries) {
    if (!mime) {
      urls.set(path, raw);
      continue;
    }
    const data = atob(raw);
    const bytes = new Uint8Array(data.length);
    for (let i = 0; i < data.length; i++) bytes[i] = data.charCodeAt(i);
    urls.set(path, URL.createObjectURL(new Blob([bytes], { type: mime })));
  }
  globalThis.__portfolioMedia = urls;
  for (const attr of ["poster", "src", "href"]) {
    const name = "data-local-" + attr;
    for (const element of document.querySelectorAll("[" + name + "]")) {
      element.setAttribute(attr, urls.get(element.getAttribute(name)));
      element.removeAttribute(name);
    }
  }
  document.currentScript.remove();
}
const script =
  "<" +
  "script>(" +
  bindMedia.toString() +
  ")(" +
  JSON.stringify(assets).replaceAll("<", "\\u003c") +
  ")</" +
  "script>";
html = html.replace("</body>", () => script + "</body>");
const output = embed ? "standalone.html" : "preview.html";
await writeFile(resolve(root, output), html);
console.log(output + " created");
