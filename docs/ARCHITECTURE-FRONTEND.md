# Architecture front-end ASPIR’AUTO

## Référence visuelle
La page `index.html` est la référence de l'identité visuelle : couleurs, typographies, composants, navigation et pied de page. Les pages spécialisées conservent leurs contenus et composants propres.

## CSS partagé
- `/assets/css/common.css` est chargé par les 12 pages HTML.
- Il définit les variables de marque de référence et les règles de base non intrusives.
- Les styles spécifiques restent locaux pendant la première phase de migration afin de préserver le rendu.
- Les variables locales historiques peuvent encore surcharger les valeurs de référence : elles devront être harmonisées après comparaison visuelle page par page.

## Création d'une nouvelle page
1. Copier `templates/page-template.html`.
2. Renseigner le titre, la description, l'URL canonique et le H1.
3. Conserver la navigation et le pied de page issus de la référence.
4. Ajouter les styles spécifiques uniquement si nécessaire.
5. Ajouter la page au menu, au pied de page et au sitemap si elle doit être publique.
6. Tester ordinateur, mobile, liens, accessibilité de base et SEO avant fusion.

## Règles de maintenance
- Ne pas dupliquer les règles globales si elles existent dans `assets/css/common.css`.
- Ne pas modifier les tarifs, textes métier, avis, galerie dynamique ou administration sans demande explicite.
- Toute modification commune doit être testée sur les 12 pages.
- Garder les scripts fonctionnels existants propres à chaque page.
- Ne pas publier directement depuis une branche de travail : passer par une Pull Request et vérifier le build Cloudflare.

## Portée de cette première étape
Cette première livraison met en place le point d'entrée CSS commun et un modèle de page standard. Elle ne constitue pas encore une extraction complète des blocs CSS répétés : cette migration doit être réalisée progressivement avec des comparaisons visuelles pour éviter les régressions.
