#!/usr/bin/env python3
"""Dependency-free structural checks for the ASPIR'AUTO static website."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlparse
import sys
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
REQUIRED_PAGES = [
    "index.html", "prestations.html", "tarifs.html", "galerie.html",
    "contact.html", "avis.html", "deposer-un-avis.html", "faq.html",
    "qui-sommes-nous.html", "cartes-cadeaux-fidelite.html",
    "mentions-legales.html", "confidentialite.html",
]

class MetadataParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.title_depth = 0
        self.title = []
        self.description = None
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag.lower() == "title":
            self.title_depth += 1
        if tag.lower() == "meta" and attrs.get("name", "").lower() == "description":
            self.description = attrs.get("content", "").strip()
    def handle_endtag(self, tag):
        if tag.lower() == "title" and self.title_depth:
            self.title_depth -= 1
    def handle_data(self, data):
        if self.title_depth:
            self.title.append(data.strip())

errors = []
for name in REQUIRED_PAGES:
    path = ROOT / name
    if not path.is_file():
        errors.append(f"Page obligatoire absente : {name}")
        continue
    parser = MetadataParser()
    try:
        parser.feed(path.read_text(encoding="utf-8"))
    except Exception as exc:
        errors.append(f"HTML illisible ({name}) : {exc}")
        continue
    if not "".join(parser.title).strip():
        errors.append(f"Balise <title> vide ou absente : {name}")
    if not parser.description:
        errors.append(f"Meta description vide ou absente : {name}")

sitemap = ROOT / "sitemap.xml"
if not sitemap.is_file():
    errors.append("sitemap.xml absent")
else:
    try:
        tree = ET.parse(sitemap)
        for loc in tree.findall(".//{*}loc"):
            url = (loc.text or "").strip()
            parsed = urlparse(url)
            if parsed.scheme not in ("http", "https") or not parsed.netloc:
                errors.append(f"URL sitemap invalide : {url}")
                continue
            page = parsed.path.rsplit("/", 1)[-1] or "index.html"
            if page.endswith(".html") and not (ROOT / page).is_file():
                errors.append(f"Page du sitemap absente du dépôt : {page}")
    except ET.ParseError as exc:
        errors.append(f"sitemap.xml invalide : {exc}")

assetsignore = ROOT / ".assetsignore"
if not assetsignore.is_file():
    errors.append(".assetsignore absent")
else:
    rules = {line.strip() for line in assetsignore.read_text(encoding="utf-8").splitlines() if line.strip() and not line.lstrip().startswith("#")}
    for rule in ("/backups/**", "/documentation/**", "/workers/**"):
        if rule not in rules:
            errors.append(f"Exclusion d'assets manquante : {rule}")

if errors:
    print("ÉCHEC — contrôles structurels ASPIR'AUTO")
    for error in errors:
        print(f"- {error}")
    sys.exit(1)

print(f"OK — {len(REQUIRED_PAGES)} pages obligatoires présentes avec title et description.")
print("OK — sitemap.xml valide et ses pages HTML existent.")
print("OK — archives, documentation et sources internes exclues des assets.")
