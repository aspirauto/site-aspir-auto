import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import {
  NAV_ACTIVE_BY_PAGE,
  PAGES,
  PUBLIC_ROOT_FILES,
} from "./site-config.mjs";

const root = process.cwd();
const dist = join(root, "dist");
const headerTemplate = readFileSync(
  join(root, "templates/partials/header.html"),
  "utf8",
);
const footerTemplate = readFileSync(
  join(root, "templates/partials/footer.html"),
  "utf8",
);

function replaceExactlyOnce(source, marker, replacement, page) {
  const count = source.split(marker).length - 1;
  if (count !== 1) {
    throw new Error(`${page}: expected exactly one "${marker}", found ${count}`);
  }
  return source.replace(marker, replacement);
}

function copyDirectory(source, destination) {
  mkdirSync(destination, { recursive: true });
  for (const entry of readdirSync(source, { withFileTypes: true })) {
    const sourcePath = join(source, entry.name);
    const destinationPath = join(destination, entry.name);
    if (entry.isDirectory()) {
      copyDirectory(sourcePath, destinationPath);
    } else if (entry.isFile()) {
      copyFileSync(sourcePath, destinationPath);
    }
  }
}

if (!existsSync(join(root, "assets/js/mobile-menu.js"))) {
  throw new Error("Missing shared mobile navigation script.");
}

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

for (const file of PUBLIC_ROOT_FILES) {
  const sourcePath = join(root, file);
  if (!existsSync(sourcePath)) {
    throw new Error(`Missing public root file: ${file}`);
  }
  copyFileSync(sourcePath, join(dist, file));
}

copyDirectory(join(root, "assets"), join(dist, "assets"));

for (const page of PAGES) {
  const sourcePath = join(root, page);
  if (!existsSync(sourcePath)) {
    throw new Error(`Missing source page: ${page}`);
  }

  let html = readFileSync(sourcePath, "utf8");
  if (!html.includes('/assets/css/components/mobile-drawer.css')) {
    html = html.replace("</head>", '  <link rel="stylesheet" href="/assets/css/components/mobile-drawer.css">\\n</head>');
  }
  const activeKey = NAV_ACTIVE_BY_PAGE[page] ?? null;
  const header = headerTemplate.replace(
    /\{\{ACTIVE_([A-Z_]+)\}\}/g,
    (_match, key) => (activeKey === key ? ' aria-current="page"' : ""),
  );
  const footer = footerTemplate.replaceAll("{{CONTACT_LINK}}", "contact.html");

  if (header.includes("{{") || footer.includes("{{")) {
    throw new Error(`${page}: unresolved layout placeholder.`);
  }

  html = replaceExactlyOnce(
    html,
    "<!-- ASPIR:AUTO:HEADER -->",
    header,
    page,
  );
  html = replaceExactlyOnce(
    html,
    "<!-- ASPIR:AUTO:FOOTER -->",
    footer,
    page,
  );
  html = replaceExactlyOnce(
    html,
    "<!-- ASPIR:AUTO:MOBILE-SCRIPT -->",
    '<script src="/assets/js/mobile-menu.js" defer></script>',
    page,
  );

  if (html.includes("ASPIR:AUTO:")) {
    throw new Error(`${page}: an ASPIR’AUTO layout marker was not replaced.`);
  }

  writeFileSync(join(dist, page), html, "utf8");
}

console.log(
  `ASPIR’AUTO build complete: ${PAGES.length} static pages written to dist/.`,
);
