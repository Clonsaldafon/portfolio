import test from "node:test";
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
const content = JSON.parse(
  await readFile(new URL("../src/content.json", import.meta.url), "utf8"),
);
test("Seven projects, unique stable IDs, accurate project phases", () => {
  assert.equal(content.projects.length, 7);
  assert.equal(new Set(content.projects.map((x) => x.id)).size, 7);
  for (const id of ["synapse", "mirror"])
    assert.equal(content.projects.find((x) => x.id === id).kind, "concept");
  for (const id of ["conductor", "korzinasha"])
    assert.equal(content.projects.find((x) => x.id === id).kind, "development");
  assert.equal(
    content.projects.find((x) => x.id === "mechanica").kind,
    "prototype",
  );
});
test("Required profile and copy are present", () => {
  for (const key of ["name", "role", "lead", "intro", "focus"])
    assert.ok(content.profile[key]?.trim());
  for (const project of content.projects)
    for (const key of ["name", "status", "summary", "detail"])
      assert.ok(project[key]?.trim());
  assert.equal(content.hardware.length, 4);
  assert.equal(content.approach.length, 6);
});
test("Links and planned media are optional, but never empty or invalid on display", async () => {
  const allLinks = [
    ...content.contacts,
    ...content.projects.flatMap((x) => x.links),
    ...(content.resume ? [content.resume] : []),
  ];
  for (const x of allLinks) {
    assert.ok(x.label?.trim());
    assert.ok(x.url?.trim());
    assert.match(
      x.url,
      /^(https?:\/\/|mailto:|tel:|(?:\.\/|\/)?[a-zA-Z0-9][^:\s]*)/,
    );
  }
  for (const p of content.projects)
    for (const m of p.media) {
      assert.ok(["image", "video"].includes(m.type));
      assert.ok(m.alt?.trim());
      assert.ok(m.src?.trim());
    }
  await access(new URL("../public/" + content.seo.image, import.meta.url));
});

test("Configured links/media resolve safely; local files must exist", async () => {
  const { safeUrl } = await import("../src/safe-url.mjs");
  const links = [
    ...content.contacts,
    ...content.projects.flatMap((p) => p.links),
    ...(content.resume ? [content.resume] : []),
  ];
  assert.equal(
    new Set(content.contacts.map((x) => x.url)).size,
    content.contacts.length,
  );
  const localExists = async (url) => {
    const resolved = safeUrl(url);
    assert.ok(resolved, "Unsafe or invalid URL: " + url);
    if (resolved.startsWith("./"))
      await access(new URL("../public/" + resolved.slice(2), import.meta.url));
  };
  for (const link of links) await localExists(link.url);
  for (const p of content.projects)
    for (const m of p.media) {
      for (const url of [m.src, m.poster, m.captions].filter(Boolean)) {
        assert.ok(
          !/^(mailto:|tel:)/i.test(url),
          "Media must resolve to a file",
        );
        await localExists(url);
      }
    }
});

test("Shared URL resolver preserves Pages subpaths and rejects unsafe protocols", async () => {
  const { safeUrl } = await import("../src/safe-url.mjs");
  for (const input of [
    "media/project.webp",
    "./media/project.webp",
    "/media/project.webp",
  ]) {
    assert.equal(safeUrl(input), "./media/project.webp");
  }
  assert.equal(
    safeUrl("https://github.com/Clonsaldafon"),
    "https://github.com/Clonsaldafon",
  );
  assert.equal(
    safeUrl("mailto:a.bezmelnitsin.a@yandex.ru"),
    "mailto:a.bezmelnitsin.a@yandex.ru",
  );
  for (const input of [
    "",
    "javascript:alert(1)",
    "//example.com",
    "https://",
    "../private",
    "media/%2e%2e/private",
    "mailto:",
    "data:bad",
  ])
    assert.equal(safeUrl(input), undefined);
});
test("MECHANICA has a general description of the automobile", () => {
  const project = content.projects.find((p) => p.id === "mechanica");
  assert.equal(
    project.summary,
    "Интерактивный трёхмерный инженерный атлас автомобиля.",
  );
  assert.doesNotMatch(
    JSON.stringify(project, (key, value) =>
      ["width", "height"].includes(key) && typeof value === "number"
        ? undefined
        : value,
    ),
    /\b(?:19|20)\d\d\b/,
  );
});
test("Every configured illustration has a local file", async () => {
  for (const project of content.projects) {
    if (project.illustration)
      await access(
        new URL(
          "../src/assets/" + project.illustration + ".webp",
          import.meta.url,
        ),
      );
  }
});
test("Два ролика с обложками и быстрым стартом MP4", async () => {
  for (const id of ["mechanica", "crystal-eyes"]) {
    const m = content.projects
      .find((p) => p.id === id)
      .media.find((m) => m.type === "video");
    assert.ok(m?.poster && m.caption && m.width > 0 && m.height > 0);
    assert.match(m.src, /^media\/[a-z-]+\/demo\.mp4$/);
    const file = await readFile(new URL("../public/" + m.src, import.meta.url));
    assert.ok(
      file.indexOf("moov") > 0 && file.indexOf("moov") < file.indexOf("mdat"),
    );
    assert.ok(file.includes("avc1"));
  }
});
