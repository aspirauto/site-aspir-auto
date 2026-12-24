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

## Règle impérative : ordinateur et téléphone
Le rendu mobile n'est pas une réduction du rendu ordinateur. Il peut avoir une disposition et une navigation différentes, à condition de conserver la même identité visuelle et les mêmes fonctionnalités.

### Ordinateur
- Conserver la disposition desktop de la page de référence : en-tête, navigation, bouton de rendez-vous, grilles et pied de page.
- Ne pas appliquer les règles mobiles en dehors de leurs points de rupture.

### Téléphone
- Conserver le comportement mobile existant et validé, y compris le menu mobile dédié lorsqu'il existe.
- Vérifier les largeurs 320, 360, 390 et 430 px, les débordements horizontaux, les tailles tactiles, les espacements et la lisibilité.
- Les grilles peuvent passer en une colonne, les éléments de navigation peuvent changer de disposition et les boutons peuvent prendre toute la largeur si le design actuel le prévoit.
- Ne jamais supprimer une fonction mobile pour simplifier le CSS desktop.

### Validation responsive obligatoire
Pour chaque page migrée, comparer avant/après sur au moins un écran desktop et un écran mobile, puis contrôler les points de rupture. Une page n'est pas considérée validée si seul le rendu desktop a été contrôlé.

## Limite de l'architecture actuelle
Le site est servi comme un ensemble de fichiers HTML statiques et le déploiement actuel lance directement `npx wrangler deploy`. Une feuille CSS commune peut centraliser les styles, mais elle ne mutualise pas automatiquement le HTML de l'en-tête et du pied de page. Pour partager réellement ces fragments HTML sans copier-coller, il faudra introduire un mécanisme de génération au moment du build (par exemple des templates compilés) et adapter la commande de build. Cette évolution doit être testée à part avant d'être activée en production ; ne pas utiliser une injection JavaScript côté navigateur comme substitut par défaut, car elle peut dégrader l'affichage initial, l'accessibilité et le référencement.

## État de la migration CSS (branche architecture/css-commun)
- Les 12 pages HTML chargent `/assets/css/common.css`.
- Les blocs CSS strictement identiques repérés sur plusieurs pages ont été extraits dans `/assets/css/shared/shared-01.css` à `shared-15.css`.
- Les références aux feuilles partagées sont insérées à l'emplacement des anciens blocs pour préserver l'ordre de cascade existant autant que possible.
- Les styles spécifiques et les blocs locaux non identiques restent dans chaque page. Ils ne doivent pas être supprimés simplement parce qu'ils se ressemblent.
- Le fichier `common.css` constitue actuellement une base commune légère (variables de marque et règles neutres), pas encore un remplacement intégral de tous les styles locaux.

## Validation avant fusion obligatoire
1. Vérifier que les 15 feuilles partagées existent et que chaque référence HTML pointe vers un fichier existant.
2. Comparer les 12 pages avec la version de `main` sur ordinateur et téléphone.
3. Vérifier les points de rupture mobiles, en particulier le menu mobile dédié, les grilles, le pied de page et les boutons.
4. Tester les interactions : navigation, rendez-vous CarnetWash, avis, galerie et comparateur, formulaire/contact, ainsi que l'administration.
5. Contrôler les erreurs console et les ressources CSS en échec.
6. Confirmer que les tarifs, avis originaux, textes, URLs et métadonnées n'ont pas changé.
7. Ne fusionner et ne déployer qu'après ces contrôles. En l'absence de prévisualisation isolée fiable, ne pas annoncer que les tests visuels sont passés.

## Limite de la mutualisation HTML
Le modèle `templates/page-template.html` sert de guide de structure et de copie de départ. Il ne génère pas automatiquement les pages et ne garantit pas à lui seul un en-tête ou pied de page unique à modifier en un seul endroit. Pour cette mutualisation HTML complète, un système de compilation de templates doit être conçu et testé séparément avant d'être activé. Ne pas introduire une injection JavaScript client pour simuler cette mutualisation.

## Précaution sur le modèle de nouvelle page
Le modèle vierge charge uniquement `common.css`. Les feuilles `shared-XX.css` sont des extractions historiques utilisées par les pages sources concernées ; certaines contiennent des variantes de navigation, des ajustements desktop/mobile et des règles explicitement marquées comme tests. Ne pas les charger toutes par défaut dans une nouvelle page. Ajouter uniquement les feuilles communes qui auront été validées comme composants génériques.
