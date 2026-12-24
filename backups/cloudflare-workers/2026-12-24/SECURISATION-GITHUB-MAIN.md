# Sécurisation de la branche main — état au 24 décembre 2026

## État vérifié

- La branche `main` est actuellement signalée comme non protégée (`protected: false`).
- Aucun ruleset de dépôt n'est retourné par l'API GitHub.
- Aucun workflow GitHub Actions n'est présent dans `.github/workflows` sur `main`.
- La connexion GitHub disponible pour cette intervention permet de lire les règles, mais ne fournit pas d'action d'écriture pour créer une protection de branche ou un ruleset. La lecture de l'endpoint de protection de branche est également refusée par GitHub avec HTTP 403.

## Configuration recommandée pour main

À appliquer dans GitHub, dans **Settings → Rules → Rulesets** (ou **Settings → Branches → Add branch protection rule**, selon l'interface) :

- Cibler exactement la branche `main`.
- Exiger une Pull Request avant fusion.
- Bloquer les pushs directs non contrôlés.
- Bloquer les force-push.
- Bloquer la suppression de `main`.
- Ne pas exiger d'approbation obligatoire si le dépôt n'a qu'un seul mainteneur disponible.
- Ne pas déclarer de checks obligatoires inexistants. Ajouter les contrôles requis lorsque des tests automatisés seront réellement configurés.
- Autoriser le déploiement Cloudflare Workers Builds après fusion validée dans `main`.

## Procédure de travail à conserver

1. Créer une branche de préparation depuis `main`.
2. Modifier uniquement les fichiers nécessaires.
3. Vérifier le diff et tester la prévisualisation.
4. Ouvrir une Pull Request vers `main`.
5. Vérifier les changements avant fusion.
6. Fusionner seulement après validation.
7. Vérifier le déploiement Cloudflare Workers Builds et le site public.

## Limite de l'intervention

Aucune règle de protection n'a été modifiée pendant cette intervention. Il faut appliquer la configuration ci-dessus dans l'interface GitHub avec un compte disposant des droits d'administration du dépôt, puis vérifier que `main` apparaît comme protégée.