# Analyse comparative administration — version 20 / version 30

## Références vérifiées

- La version 20 de `aspirauto-gallery-admin` porte l'identifiant Cloudflare `74394c45-3d01-43c6-a599-05f8766b0ac3`.
- La configuration Cloudflare archivée dans la branche `maintenance/securisation-audit-2026-12-23` montre cette version 20 déployée à 100 % lors de la restauration du 23 décembre 2026.
- Le fichier `version-20-snapshot-2026-12-23.js` est le snapshot de code sauvegardé dans cette branche au moment de cette restauration.
- La version actuellement déployée est la version 30, à 100 % depuis le 24 décembre 2026.

## Différences constatées

Le snapshot de la version 20 contient le comparateur avant/après dans l'administration :
- section HTML `comparisons-panel` ;
- logique JavaScript `comparePub` et gestion du comparateur ;
- routes API `/api/comparisons` ;
- références au stockage `comparisons/index.json`.

La version 30 sauvegardée dans ce dossier ne contient plus ces éléments.

Les éléments principaux de gestion de la galerie et des avis sont présents dans les deux sources :
- binding R2 `GALLERY_BUCKET` ;
- routes `/api/photos` ;
- routes `/api/reviews` ;
- chargement des photos et des avis dans l'interface.

## Conclusion technique prudente

La sauvegarde permet désormais de conserver le code historique de référence version 20 et le code actuellement déployé version 30.

Elle confirme que le comparateur était présent dans le snapshot de référence et qu'il a été retiré de la version actuelle. En revanche, elle ne démontre pas la cause de l'écran d'administration vide : les sources exactes des versions intermédiaires défaillantes 21 à 29 ne sont pas présentes dans le dépôt et l'API Cloudflare consultée expose leurs métadonnées, pas leur contenu source téléchargeable.

Il serait donc incorrect d'attribuer la panne à une instruction, à R2 ou à un binding sans retrouver le code ou les journaux des versions défaillantes.

## Vérifications de sécurité

- Les versions 20 et 30 utilisent le même binding R2 de production `GALLERY_BUCKET` vers `aspirauto-galerie`.
- Le code version 30 conserve les routes et fonctions de gestion des photos et avis.
- Aucune modification du Worker de production n'a été faite pendant cette analyse.
