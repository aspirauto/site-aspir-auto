import assert from "node:assert/strict";
import {
  existsSync,
  readFileSync,
  readdirSync,
} from "node:fs";
import { join } from "node:path";
import {
  NAV_ACTIVE_BY_PAGE,
  PAGES,
  PUBLIC_ROOT_FILES,
} from "./site-config.mjs";

const root = process.cwd();
const dist = join(root, "dist");
const count = (value, needle) => value.split(needle).length - 1;
const extract = (value, pattern) => value.match(pattern)?.[0] ?? "";

function assertLocalReference(url, page) {
  if (
    !url ||
    /^(https?:|mailto:|tel:|data:|javascript:|#)/i.test(url)
  ) {
    return;
  }

  const clean = url.split(/[?#]/, 1)[0];
  if (!clean) return;

  let relativePath = clean.startsWith("/") ? clean.slice(1) : clean;
  if (relativePath === "" || relativePath === ".") relativePath = "index.html";
  else if (!relativePath.includes(".") && !relativePath.endsWith("/")) relativePath += ".html";
  if (relativePath.endsWith("/")) relativePath += "index.html";

  const target = join(dist, relativePath);
  assert.ok(
    existsSync(target),
    `${page}: local reference does not exist: ${url}`,
  );
}

assert.ok(existsSync(dist), "dist/ does not exist. Run the build first.");

const expectedRootFiles = [...PAGES, ...PUBLIC_ROOT_FILES, "assets"].sort();
const actualRootFiles = readdirSync(dist).sort();
assert.deepEqual(
  actualRootFiles,
  expectedRootFiles,
  "dist/ must contain only the allowlisted public pages, files and assets.",
);

for (const page of PAGES) {
  const source = readFileSync(join(root, page), "utf8");
  const output = readFileSync(join(dist, page), "utf8");

  const sourceMain = extract(source, /<main\b[\s\S]*?<\/main>/i);
  const outputMain = extract(output, /<main\b[\s\S]*?<\/main>/i);
  assert.ok(sourceMain, `${page}: source main content is missing.`);
  assert.equal(
    outputMain,
    sourceMain,
    `${page}: main content changed during layout generation.`,
  );

  const header = extract(
    output,
    /<header\b(?=[^>]*class="topbar")[\s\S]*?<\/header>/i,
  );
  const footer = extract(
    output,
    /<footer\b(?=[^>]*class="site-footer")[\s\S]*?<\/footer>/i,
  );

  assert.ok(header, `${page}: generated header is missing.`);
  assert.ok(footer, `${page}: generated footer is missing.`);
  assert.equal(count(output, '<script src="/assets/js/mobile-menu.js" defer></script>'), 1);
  assert.equal(count(header, 'aria-current="page"'), NAV_ACTIVE_BY_PAGE[page] ? 1 : 0);
  assert.equal(count(footer, 'href="qui-sommes-nous.html"'), 1);
  assert.ok(!footer.includes('href="cartes-cadeaux-fidelite.html"'));
  assert.ok(output.includes('/assets/css/common.css'));
  assert.ok(!output.includes('/assets/css/shared/'));
  assert.ok(!output.includes("ASPIR:AUTO:"));

  const title = extract(output, /<title\b[^>]*>[\s\S]*?<\/title>/i);
  const description = extract(
    output,
    /<meta\b[^>]*name=["']description["'][^>]*>/i,
  );
  const canonical = extract(
    output,
    /<link\b[^>]*rel=["']canonical["'][^>]*>/i,
  );
  assert.ok(title, `${page}: title is missing.`);
  assert.ok(description, `${page}: meta description is missing.`);
  assert.ok(canonical, `${page}: canonical URL is missing.`);
  const expectedCanonical = page === "index.html" ? "https://www.aspirauto11.fr/" : `https://www.aspirauto11.fr/${page.slice(0, -5)}`;
  assert.ok(canonical.includes(`href="${expectedCanonical}"`), `${page}: canonical URL must be ${expectedCanonical}`);
  assert.ok(!/<a\\b[^>]*\\bhref=["\"][^"\"]+\\.html(?:[#?][^"\"]*)?["\"]/i.test(output), `${page}: internal links must use extensionless canonical URLs.`);

  for (const match of output.matchAll(/\b(?:href|src)=["']([^"']+)["']/gi)) {
    assertLocalReference(match[1], page);
  }
}

const sitemap = readFileSync(join(dist, "sitemap.xml"), "utf8");
for (const page of PAGES.filter((value) => value !== "index.html")) {
  const canonicalPath = page === "index.html" ? "https://www.aspirauto11.fr/" : `https://www.aspirauto11.fr/${page.slice(0, -5)}`;
  assert.ok(sitemap.includes(`<loc>${canonicalPath}</loc>`), `sitemap.xml is missing canonical URL ${canonicalPath}`);
}

const tariffs = readFileSync(join(dist, "tarifs.html"), "utf8");
for (const price of [
  "35 €", "60 €", "95 €",
  "40 €", "65 €", "105 €",
  "45 €", "75 €", "120 €",
  "55 €", "90 €", "140 €",
]) {
  assert.ok(tariffs.includes(price), `Official tariff missing: ${price}`);
}

const manifest = JSON.parse(readFileSync(join(dist, "site.webmanifest"), "utf8"));
for (const icon of manifest.icons ?? []) {
  assert.ok(
    existsSync(join(dist, icon.src.replace(/^\//, ""))),
    `Manifest icon is missing: ${icon.src}`,
  );
}

assert.ok(existsSync(join(dist, "assets/css/common.css")));
assert.ok(existsSync(join(dist, "assets/js/mobile-menu.js")));

console.log(
  `ASPIR’AUTO validation passed: ${PAGES.length} pages, layout, links, SEO, sitemap, manifest, tariffs and public-file allowlist.`,
);
