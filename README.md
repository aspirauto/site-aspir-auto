# ASPIR’AUTO — site vitrine

Site officiel : https://www.aspirauto11.fr

## Développement

Le dépôt contient les pages HTML sources, les fragments communs et les ressources publiques. Les fichiers finaux sont générés dans `dist/`.

Pour générer et contrôler le site localement :

```sh
npm run build
```

Le build ne copie dans `dist/` que les 12 pages publiques, `robots.txt`, `sitemap.xml`, `site.webmanifest` et `assets/`. Les archives, documents, templates et scripts de build restent hors du répertoire servi.

## Publication Cloudflare

Le Worker existant reste `site-aspir-auto`. Le répertoire d'assets servi est `./dist`.

Workers Builds doit exécuter `npm run build` avant chaque déploiement, en production comme en Preview. Wrangler est fixé à la version `4.135.0` dans `package.json` afin que le Preview puisse communiquer son URL à Workers Builds.

Les commandes de déploiement restent celles du Worker existant. Ne pas créer un Worker permanent par page.
