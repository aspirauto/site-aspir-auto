# Sauvegarde des Workers Cloudflare — 24 décembre 2026

Cette branche conserve une copie du code actuellement exporté depuis Cloudflare et les métadonnées non secrètes associées.

## Workers sauvegardés

- `aspirauto-gallery-admin/worker.js` : code exact exporté du Worker d'administration, version 30 déployée à 100 %.
- `aspirauto-gallery-admin/cloudflare-metadata.json` : configuration non secrète, bindings, versions et déploiements exportés.
- `aspirauto-gallery-public/worker.js` : code exact exporté du Worker de galerie publique, version 8 déployée à 100 %.
- `aspirauto-gallery-public/cloudflare-metadata.json` : configuration non secrète, bindings, versions et déploiements exportés.

Les deux Workers utilisent le binding R2 `GALLERY_BUCKET` vers le bucket de production `aspirauto-galerie`.

## Site public principal

Le site principal est déjà versionné à la racine du dépôt (pages HTML, ressources et `wrangler.jsonc`). Son code ne doit pas être remplacé par les Workers de galerie ou d'administration.

## Limites de cette sauvegarde

- Les secrets et valeurs sensibles ne sont volontairement pas exportés.
- Les données R2 ne sont pas incluses dans GitHub. Elles sont conservées dans le bucket distinct `aspirauto-galerie-backup-20261223`.
- L'API Cloudflare consultée expose les métadonnées de la version historique 20 de l'administration, mais pas son ancien code source. Cette sauvegarde ne permet donc pas, à elle seule, de comparer ligne par ligne la version 20 avec la version 30.
- Ne pas déployer directement ces copies sans restaurer et vérifier au préalable les bindings, les secrets et les paramètres de l'environnement cible.

Cette branche est une sauvegarde de référence et ne doit pas être fusionnée automatiquement dans `main` : cela déclencherait potentiellement le déploiement du site public principal.