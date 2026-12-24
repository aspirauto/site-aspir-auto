# ASPIR’AUTO — Site vitrine officiel

Dépôt du site vitrine de l'entreprise ASPIR’AUTO – nettoyage automobile.

## Structure du dépôt

### Pages publiques
Les fichiers HTML restent à la racine du dépôt (index.html, prestations.html, tarifs.html, etc.). Cette organisation est volontaire : les chemins actuels du site et les liens entre les pages doivent rester inchangés.

### Ressources du site
- assets/ : logos et images utilisés par les pages.
- site.webmanifest : métadonnées de l'installation du site.
- robots.txt : directives destinées aux robots d'indexation.
- sitemap.xml : liste des pages destinées aux moteurs de recherche.

### Configuration de publication
- wrangler.jsonc : configuration du déploiement Cloudflare.
- .assetsignore : exclut du transfert les dossiers locaux .git et .wrangler.
- README.md : présent document.

### Archives
- archives/ : anciennes versions conservées pour référence. Ces fichiers ne sont pas des pages publiques actives.

### Sauvegardes techniques
- backups/ : exports de référence des Workers Cloudflare et leurs métadonnées.
- Les sauvegardes sont conservées sur une branche dédiée et ne doivent pas être fusionnées dans main, car elles ne constituent pas une version du site à publier.

## Règles importantes

1. Ne pas déplacer les pages HTML hors de la racine sans vérifier et adapter tous les liens, chemins et règles de publication.
2. Ne pas supprimer ou renommer les images de assets/ sans vérifier leurs références dans les pages.
3. Ne pas modifier wrangler.jsonc ou .assetsignore sans vérifier les conséquences sur le déploiement.
4. Ne jamais remplacer les données de galerie ou les avis clients par des fichiers HTML : ces données sont gérées par les Workers et le stockage R2.
5. Les changements du site doivent être préparés sur une branche dédiée, vérifiés, puis intégrés à main uniquement après validation.
6. La branche de sauvegarde backup/cloudflare-workers-2026-12-24 est une archive technique ; ne pas la fusionner dans main.

## Hébergement

Le site public principal est publié avec Cloudflare Workers Builds depuis la branche main du dépôt aspirauto/site-aspir-auto.

Les Workers de galerie publique et d'administration sont des services distincts. Leurs exports sont conservés dans backups/cloudflare-workers/.
