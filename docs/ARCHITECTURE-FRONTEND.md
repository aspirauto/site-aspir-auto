# Architecture front-end ASPIR’AUTO

## Objectif et principe

Les pages sources restent des fichiers HTML lisibles dans le dépôt. Le menu, l'en-tête, le pied de page et le script du menu mobile sont désormais maintenus dans une source unique, puis intégrés au moment du build.

Le navigateur reçoit des fichiers HTML complets et statiques : aucun header/footer n'est injecté après le chargement par JavaScript. Le SEO, les liens, l'accessibilité et le rendu initial restent donc portés par le HTML généré.

## Sources communes

- `templates/partials/header.html` : en-tête et navigation desktop.
- `templates/partials/footer.html` : pied de page officiel.
- `assets/js/mobile-menu.js` : comportement commun du menu mobile.
- `assets/css/common.css` : variables de marque et règles CSS de base.
- `assets/css/components/` : styles partagés et variantes de composants.
- `scripts/site-config.mjs` : liste des pages publiques et correspondance des liens actifs.
- `scripts/build-site.mjs` : génération des pages statiques dans `dist/`.
- `scripts/validate-site.mjs` : contrôles bloquants avant déploiement.
- `package.json` : commande de build et version Wrangler fixée à 4.135.0.

Les pages sources contiennent trois marqueurs : `ASPIR:AUTO:HEADER`, `ASPIR:AUTO:FOOTER` et `ASPIR:AUTO:MOBILE-SCRIPT`. Le build les remplace par les fragments officiels. La navigation active est calculée à partir de `NAV_ACTIVE_BY_PAGE`. La page `deposer-un-avis.html` active le lien « Avis ».

## Architecture CSS

- `common.css` reste la base légère : variables, reset et règles neutres.
- Les styles partagés sont rangés dans `components/` avec des noms explicites.
- Les styles qui ne sont pas strictement identiques restent propres à leurs pages.
- Les anciennes feuilles `shared-01.css` à `shared-15.css` ont été renommées selon leur fonction.
- Les doublons stricts de fond de page et de navigation desktop expérimentale ont été regroupés.
- Les blocs CSS répétés identiques ont été externalisés en conservant leur position dans l'ordre de chargement.
- Les variantes mobiles, corrections locales et styles expérimentaux restent séparés : ne pas les charger globalement sans contrôle visuel.

Le fichier `navigation-desktop-large-experiment.css` conserve explicitement son statut expérimental ; il ne doit pas devenir le style par défaut du modèle.

## Build statique et Cloudflare

Le dépôt conserve les sources à la racine, mais Cloudflare Workers Assets doit servir uniquement `./dist`.

Le build copie explicitement :
- les 12 pages HTML générées ;
- `robots.txt`, `sitemap.xml` et `site.webmanifest` ;
- le dossier public `assets/`.

Il n'inclut pas `archives/`, `docs/`, `templates/`, `scripts/`, `README.md`, `package.json`, `wrangler.jsonc` ou les fichiers de configuration internes. Cela évite de publier les archives et documents de maintenance comme ressources du site.

Commande à exécuter dans Workers Builds, pour la production et les previews :

```sh
npm run build
```

La commande de déploiement reste `npx wrangler deploy`. La commande Preview reste `npx wrangler preview`. Wrangler est fixé à `4.135.0` dans `package.json`, version minimale documentée pour que la commande Preview transmette son URL à Workers Builds.

**Prérequis de publication :** le build command Workers Builds est actuellement vide. Il doit être configuré sur `npm run build` pour la production et les previews avant le premier push de cette architecture. Aucun changement de cette configuration ni aucun déploiement n'est effectué dans la préparation actuelle.

Ne pas définir simultanément un build CI Workers Builds et `build.command` dans Wrangler : Cloudflare précise que cela peut lancer le build deux fois.

Le dossier `dist/` est généré et ignoré par Git. Il ne doit pas être édité manuellement ni commité.

## Ajouter une page

1. Copier `templates/page-template.html` vers un nouveau fichier HTML à la racine.
2. Remplacer les placeholders de titre, description, canonical, H1 et contenu.
3. Conserver les trois marqueurs de layout.
4. Ajouter le nom du fichier à `PAGES` dans `scripts/site-config.mjs`.
5. Ajouter une entrée à `NAV_ACTIVE_BY_PAGE` uniquement si la page doit activer un lien de navigation.
6. Ajouter les liens validés au menu/footer si nécessaire.
7. Ajouter l'URL au sitemap.
8. Exécuter `npm run build` avant toute publication.

## Validation automatique

Le validateur vérifie :
- la présence des 12 pages attendues ;
- un header, un footer et un script mobile générés par page ;
- l'absence de marqueurs non remplacés et de références vers les anciens CSS ;
- l'existence des liens et ressources locales ;
- la présence des titres, descriptions et URL canoniques ;
- la conservation exacte du contenu de chaque élément `main` entre source et sortie ;
- les 12 tarifs officiels dans `tarifs.html` ;
- la présence des pages dans le sitemap et des icônes du manifest ;
- l'absence de fichiers internes dans `dist/`.

La comparaison du contenu `main` garantit que la génération ne réécrit pas les prestations, tarifs, avis, galerie, formulaires ou contenus métier. Les 12 contenus principaux de cette branche ont également été comparés à `main` : ils sont identiques.

## Contrôles qui restent obligatoires avant fusion

Le validateur est un contrôle structurel, pas un test de navigateur. Il ne certifie pas le rendu visuel.

Après mise à jour de la branche et génération d'une nouvelle Preview isolée, contrôler les 12 pages :
- desktop ;
- 320, 360, 390 et 430 px ;
- menu mobile, header, footer, images, boutons, grilles et débordements ;
- liens, formulaires, CarnetWash, avis, galerie et scripts propres aux pages.

Contrôler également les erreurs console et réseau. Ne pas toucher aux Workers galerie/admin, au bucket R2, aux secrets, à Access, aux DNS ou à OVH pour ce chantier HTML/CSS.

## État de cette préparation

- Sources et branche de travail inspectées.
- 12 pages identifiées et contenus principaux comparés à `main`.
- En-tête, footer et script mobile préparés pour mutualisation.
- CSS renommés et doublons stricts regroupés.
- Générateur et validateur ajoutés.
- `wrangler.jsonc` préparé pour servir `dist/`.
- Build statique préparé via `npm run build`, avec Wrangler 4.135.0 fixé pour les previews.
- Tests statiques simulés sur les 12 pages : marqueurs, navigation active, contenu `main`, tarifs et références CSS contrôlés.
- Build réel, validation Node dans le dépôt, tests visuels Preview, fusion et déploiement restent à effectuer après autorisation de la nouvelle Preview.

La production reste sur sa version actuelle tant que la PR n'est pas fusionnée et que le Worker n'a pas été redéployé.
