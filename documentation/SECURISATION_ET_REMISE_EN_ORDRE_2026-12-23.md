# ASPIR’AUTO — plan de sécurisation et remise en ordre
Date de l’audit : 23 décembre 2026
Branche de travail : maintenance/securisation-audit-2026-12-23
Base : branche main au moment de la création.

> Document de travail uniquement. Cette branche n’est pas main : elle ne doit pas déclencher la publication du site public. Aucune modification Cloudflare, DNS, Worker de production ou donnée R2 n’est autorisée par ce document.

## Objectif
Stabiliser le site public et l’administration, préserver les données, rendre les futures modifications reproductibles et réduire les environnements de test sans supprimer de dépendance active.

## Architecture observée
Workers permanents :
- `site-aspir-auto` : site public, domaine aspirauto11.fr et www.aspirauto11.fr.
- `aspirauto-gallery-admin` : interface d’administration.
- `aspirauto-gallery-public` : API publique des photos, avis et comparateur.

Environnements de prévisualisation observés :
- `aspirauto-gallery-admin-preview`
- `aspirauto-gallery-public-preview`
- `aspirauto-fidelite-preview`

Stockage observé :
- R2 production : `aspirauto-galerie`
- R2 preview : `aspirauto-galerie-preview`

Ne supprimer aucun environnement avant cartographie des appels, domaines, bindings, données et journaux.

## Historique des incidents à conserver
### Incident administration antérieur
- Interface admin devenue vide / fonctions indisponibles.
- Plusieurs tentatives de restauration n'ont pas rendu le fonctionnement attendu.
- La version 20 a constitué le dernier état confirmé comme fonctionnel au moment de l'audit du 23/12/2026.
- Les cinq avis originaux et les photos de galerie faisaient partie des éléments à préserver.
- Cause racine exacte non démontrée : ne pas transformer les hypothèses en faits.

### Incident après ajout du comparateur Avant/Après
Chronologie reconstituée à partir des informations utilisateur et de l'historique GitHub :
- comparateur interactif ajouté sur l'accueil ;
- chargement dynamique des photos depuis l'administration ;
- application des paramètres de recadrage côté accueil ;
- ajout du réglage de rotation ;
- améliorations visuelles ultérieures ;
- après les modifications de cadrage (zoom, rotation, position), l'administration est devenue vide.
Cette proximité temporelle ne prouve pas à elle seule la cause. Il faut comparer les versions fonctionnelles et défaillantes et examiner les logs, réponses API, schémas JSON, bindings et erreurs JavaScript.

## État technique constaté pendant l'audit
- Le Worker d'administration était déployé sur la version 20 à la date de l'audit.
- Les Workers admin et public utilisent le bucket R2 de production.
- La règle de cycle de vie R2 constatée concerne uniquement l'abandon des multipart uploads après sept jours ; ce n'est pas une sauvegarde.
- La journalisation observabilité était désactivée sur les Workers galerie observés.
- Le dépôt principal contient le site et sa configuration Wrangler ; les sources complètes des Workers galerie doivent être centralisées et reliées à leurs versions actives.
- La branche main était indiquée non protégée lors du contrôle.
- `.assetsignore` ne contenait que `.git` et `.wrangler` ; vérifier l'exposition potentielle des archives avant tout changement.
- Le domaine et la zone Cloudflare étaient actifs ; ne pas modifier DNS/OVH sans inventaire complet et tests mail.
- Aucun test HTTP/navigateur exhaustif de toutes les pages n'a été validé dans cet audit.

## Plan obligatoire — ordre de réalisation
### P0 — sauvegarder et prouver la restauration
1. Télécharger le code exact de chaque Worker de production et conserver les métadonnées/version IDs, bindings, routes, domaines et paramètres non secrets.
2. Exporter le contenu complet de R2 production, y compris les index JSON, photos, comparaisons, avis, soumissions en attente et métadonnées.
3. Vérifier les volumes, nombres d'objets, tailles, clés et checksums lorsque possible.
4. Stocker une copie indépendante hors du bucket de production et hors du déploiement public.
5. Tester une restauration sur un environnement isolé sans toucher aux données de production.
6. Ne jamais committer de secrets, tokens, clés API, credentials ou variables sensibles dans Git.

### P1 — sources versionnées
1. Centraliser les sources des trois Workers de production dans des répertoires dédiés et documenter leur mode de déploiement.
2. Conserver un mapping explicite entre source Git, commit, version Cloudflare et Worker.
3. Distinguer les secrets des variables de configuration et documenter les bindings.
4. Ne pas faire dépendre le déploiement du site statique du déploiement des Workers galerie.

### P2 — non-régression
Créer des tests automatiques et une checklist de validation :
- accueil, navigation, responsive, toutes les pages publiques ;
- comparateur : lecture des données, images avant/après, zoom, rotation, positionnement ;
- admin : authentification Access, chargement, liste galerie, avis, compteurs, ajout/modification/suppression ;
- opérations de comparaison effectuées uniquement sur données de test ;
- API publiques : statuts HTTP, JSON, CORS, absence de fuite d'informations ;
- vérification des cinq avis originaux sans altération ;
- vérification des liens CarnetWash, contact et SEO/sitemap.

Un changement du comparateur ne doit pas modifier le contrat API ou le format de stockage sans migration rétrocompatible et tests.

### P3 — GitHub et déploiement
- Protéger main contre les pushes directs.
- Utiliser des branches de préparation et Pull Requests.
- Ajouter lint/tests et contrôles de build avant déploiement.
- Confirmer que seuls les changements attendus déclenchent Workers Builds.
- Vérifier le HTML réellement servi après publication.
- Documenter le rollback et tester la procédure hors production.

### P4 — simplification Cloudflare
- Conserver les trois Workers de production tant que leurs rôles et dépendances existent.
- Cartographier les trois environnements preview.
- Après sauvegarde et vérification, décider lesquels conserver, mutualiser ou supprimer.
- Cible : un environnement de test partagé et temporaire si compatible avec les dépendances ; pas de suppression sur la seule base du nom.
- Vérifier Access, routes, domaines, bindings, R2 et appels inter-Workers avant toute suppression.

### P5 — DNS et messagerie
- Exporter l'inventaire DNS actuel.
- Vérifier A/AAAA/CNAME, MX, SPF, DKIM, DMARC, proxy Cloudflare et DNSSEC.
- Ne pas supprimer d'enregistrement ancien sans preuve d'inutilité.
- Tester réception et émission du mail professionnel après toute modification.

## Procédure obligatoire pour toute future modification
1. Lire la documentation et identifier le composant exact.
2. Relever le commit/version de référence et vérifier la sauvegarde.
3. Modifier uniquement le composant nécessaire.
4. Lancer les tests automatiques et les tests fonctionnels concernés.
5. Valider sur environnement isolé pour toute modification Worker, API, stockage ou authentification.
6. Faire relire le diff et vérifier l'absence de fichiers/données/secrets indésirables.
7. Publier uniquement après validation.
8. Contrôler le site réellement servi, l'administration et les APIs.
9. Consigner commit, version Cloudflare, tests et résultat.
10. En cas d'échec, arrêter les changements et revenir à la version connue, sans écraser les données R2.

## État d'avancement
- [x] Audit initial des noms de Workers, buckets et rôles principaux.
- [x] Identification des deux incidents et de la chronologie du comparateur.
- [ ] Export complet des sources des Workers production.
- [ ] Sauvegarde indépendante vérifiée de R2 production.
- [ ] Test de restauration isolé.
- [ ] Cartographie complète des bindings, routes et variables.
- [ ] Protection de main.
- [ ] Tests automatisés et checklist navigateur.
- [ ] Audit DNS/mail complet et validation.
- [ ] Décision documentée sur les previews.
- [ ] Documentation technique et prompt de référence consolidés.

## Règles non négociables
- Aucune suppression de Worker, bucket, objet R2, DNS ou accès sans inventaire, sauvegarde et test de restauration.
- Aucune publication directe depuis une branche de travail.
- Aucune refonte simultanée de plusieurs composants interdépendants.
- Ne jamais déclarer une sauvegarde valide sans test de restauration.
- Ne jamais affirmer qu'une cause est établie sans preuve.
- La stabilité et l'intégrité des données priment sur la simplification visuelle de la console Cloudflare.


## Mise à jour opérationnelle — 23 décembre 2026, étape 2
### Sources et configurations archivées
Les sources courantes récupérées depuis Cloudflare pour :
- `aspirauto-gallery-admin` → `workers/aspirauto-gallery-admin/src/index.js`
- `aspirauto-gallery-public` → `workers/aspirauto-gallery-public/src/index.js`

Les configurations non secrètes et les dix derniers déploiements disponibles ont été archivés dans les fichiers `cloudflare-production-config.json` correspondants.
Le Worker principal `site-aspir-auto` est un Worker statique/asset : l'endpoint de téléchargement du script ne renvoie pas de source JS exploitable. Sa source est le dépôt GitHub et sa configuration Wrangler ; il reste à archiver et vérifier ces fichiers comme référence de déploiement.

### Inventaire R2 constaté en lecture seule
Inventaire des objets et métadonnées archivé dans `backups/r2-inventory-2026-12-23.json`.
- Production `aspirauto-galerie` : 29 objets, 5 414 927 octets.
- Prévisualisation `aspirauto-galerie-preview` : 3 objets, 300 503 octets.
- Le JSON du comparateur est valide et contient 8 entrées ; une entrée est active.
- `reviews/reviews.json` est valide et contient 5 avis.
- `reviews/pending-submissions.json` est valide et contient 0 soumission.
- Les objets de production comprennent 11 photos de galerie et 16 fichiers d'images de comparateur, plus les trois JSON. Le nombre historique de photos ne doit pas être considéré comme un invariant.

Attention : cet inventaire ne contient que les clés, tailles, ETags, dates et types MIME. Il ne constitue PAS une sauvegarde des octets des images ou des JSON. Les contenus des avis et les photos clients ne sont pas copiés dans le dépôt GitHub.

### Point de vigilance sur les comparaisons
Le stockage contient huit entrées de comparateur et plusieurs paires historiques. Ne supprimer aucune paire inactive sans confirmation métier et sans sauvegarde binaire complète. La comparaison active observée est identifiée dans l'inventaire ; conserver ses deux images et ses paramètres de cadrage.

### Statut révisé
- [x] Sources actuelles des deux Workers galerie archivées dans la branche de maintenance.
- [x] Configurations non secrètes et historique récent des déploiements archivés.
- [x] Inventaire R2 production et preview archivé.
- [x] Intégrité JSON des index/avis contrôlée et compteurs relevés sans exposer les avis.
- [ ] Sauvegarde binaire indépendante des 29 objets R2 de production.
- [ ] Test de restauration des objets sur un stockage isolé.
- [ ] Vérification de l'archive du code correspondant exactement à la version admin 20 (comparer l'upload actuel et les métadonnées de version).
- [ ] Archive vérifiée de la source/configuration du Worker statique principal.


### Précision importante — version déployée vs source récupérée
L'API Cloudflare confirme que la version 20 (ID `74394c45-3d01-43c6-a599-05f8766b0ac3`) est déployée à 100 % sur `aspirauto-gallery-admin`.
L'endpoint de lecture du Worker a livré le contenu de la version courante téléversée, sans permettre de prouver que ce contenu est strictement identique au bundle de la version 20. L'endpoint de détail de version fournit les métadonnées et bindings, pas le contenu source.
Par conséquent, le fichier `workers/aspirauto-gallery-admin/src/index.js` est une archive du code actuellement récupérable auprès du Worker, PAS une copie certifiée du bundle exact de la version 20. Il ne doit pas être utilisé pour redéployer ou restaurer la production avant comparaison.
La source exacte de la version 20 reste à obtenir via une archive antérieure fiable ou un export adapté de Cloudflare. La sauvegarde des données R2 reste également incomplète.


## Mise à jour opérationnelle — sauvegarde R2 effectuée
Le 23/12/2026, un bucket de sauvegarde distinct a été créé dans Cloudflare R2 :
`aspirauto-galerie-backup-20261223` (localisation WEUR, classe Standard, juridiction default).
Aucune donnée du bucket source n'a été modifiée ni supprimée.

Les 29 objets du bucket de production `aspirauto-galerie` ont été copiés vers le bucket de sauvegarde :
- volume source : 5 414 927 octets ;
- volume sauvegarde : 5 414 927 octets ;
- 26 objets binaires (images) vérifiés par SHA-256 après relecture depuis le bucket de destination ;
- 3 objets JSON relus et comparés sémantiquement, car l'API Cloudflare restitue ces objets sous forme JSON parsée ;
- manifeste enregistré dans le bucket de sauvegarde sous `_backup-manifest-2026-12-23.json` et dans GitHub sous `backups/r2-backup-manifest-2026-12-23.json`.

Le bucket preview n'a pas été modifié.
Cette sauvegarde est une copie séparée, mais reste dans le même compte Cloudflare : elle protège contre une suppression ou corruption logique du bucket de production, mais pas contre la perte ou compromission du compte Cloudflare entier. Prévoir ensuite une copie hors compte (ou export chiffré externe) et une politique de sauvegardes récurrentes.

### Statut révisé
- [x] Copie des 29 objets R2 de production dans un bucket de sauvegarde distinct.
- [x] Vérification de lecture après écriture pour chaque objet.
- [x] Comparaison SHA-256 des images binaires.
- [x] Comparaison sémantique des trois JSON.
- [x] Manifeste détaillé archivé dans R2 et GitHub.
- [ ] Copie hors compte Cloudflare.
- [ ] Test de restauration applicative depuis le bucket de sauvegarde vers un bucket temporaire isolé.
- [ ] Vérification certifiée du bundle exact de la version 20 de l'administration.


## Revue GitHub
Une Pull Request brouillon #24 a été ouverte vers `main` : https://github.com/aspirauto/site-aspir-auto/pull/24
Elle contient uniquement de la documentation et des archives ; elle n'est pas fusionnée. Le pipeline de production ne doit pas être déclenché depuis cette branche.


## Mise à jour — revue de la branche de maintenance
- La configuration Wrangler du site indique `assets.directory: "."`. Les archives `backups/`, `documentation/` et `workers/` se trouvent donc sous la racine du répertoire d'assets.
- Le fichier `.assetsignore` a été complété sur la branche de maintenance pour exclure explicitement ces trois répertoires, en plus de `.git` et `.wrangler`. Cette correction n'a pas été déployée.
- La récupération GitHub du fichier `workers/aspirauto-gallery-admin/src/index.js` renvoie un contenu contenant une marque de troncature. Cette copie ne peut pas être considérée comme un fichier source complet ni être utilisée pour un déploiement.
- La comparaison GitHub entre le commit `3480cf1fc8d05541f90a47f181358199f2f0077c` et `a9326840e471a1c8d959cf08263b2087566cd778` montre dix commits et un seul fichier du site modifié : `index.html`. Les changements du Worker admin (versions Cloudflare 20 à 29) ne sont pas représentés par cette comparaison GitHub.
- Conclusion : l'historique GitHub du comparateur permet d'étudier l'intégration sur l'accueil, mais ne permet pas à lui seul d'identifier la régression de l'administration. Il faut obtenir le bundle exact de la version 20 et les bundles des versions intermédiaires/défaillantes, ou reconstruire un diff fiable à partir de sources complètes.
- La PR #24 reste brouillon et non fusionnée. Avant toute fusion, vérifier que les exclusions d'assets sont bien prises en compte par le pipeline et contrôler l'absence de fichiers sensibles dans le diff.


## Mise à jour — capture du contenu Worker admin
- Le point d'accès Cloudflare de contenu du Worker admin a permis de récupérer un script complet de 48 403 caractères, sans marque de troncature. Le contenu a été archivé dans `workers/aspirauto-gallery-admin/src/index-live-content-snapshot-2026-12-23.js`.
- Attention : cet endpoint renvoie le contenu courant du script et ne permet pas de demander explicitement le bundle d'un `version_id`. La capture a été faite alors que le déploiement v20 était observé à 100 %, mais cela ne suffit pas à prouver que le contenu retourné correspond exactement au bundle immuable v20 (des versions 21 à 29 avaient été uploadées avant la restauration). Le fichier est donc un instantané de contenu utile à l'analyse, **pas une source certifiée v20 et jamais un artefact à redéployer en production**.
- Une première archive avait été nommée `index-v20-live-capture.js`, puis immédiatement retirée de la branche pour éviter cette ambiguïté. Le nom de l'archive conservée a été corrigé.
- Le script capturé contient bien l'interface et les contrôles du comparateur (cadrage, zoom, rotation), mais la présence de ces éléments ne prouve pas qu'ils sont responsables de l'incident.
- Le SHA-256 calculé sur le seul corps JavaScript ne correspond pas à l'ETag de version exposé par Cloudflare ; aucune équivalence de bundle n'est donc revendiquée.


## Mise à jour — vérification des environnements et de Cloudflare Access
- Les Workers de prévisualisation existent déjà : `aspirauto-gallery-admin-preview` et `aspirauto-gallery-public-preview`.
- Leur binding `GALLERY_BUCKET` pointe vers `aspirauto-galerie-preview`, et non vers le bucket de production `aspirauto-galerie`. C'est une séparation utile pour les essais, sous réserve de contrôler le contenu du bucket preview avant toute écriture.
- Une application Cloudflare Access dédiée protège l'URL de prévisualisation de l'administration. Une autre application Access protège l'URL de l'administration de production. Les deux politiques observées sont des règles Allow limitées à deux adresses explicitement autorisées ; ne pas modifier ces règles pendant les travaux de réparation.
- Les diagrammes Cloudflare confirment que les Workers admin et public de production utilisent tous deux le bucket R2 de production. Les deux Workers preview utilisent le bucket preview.
- Les journaux et traces sont désactivés sur les quatre Workers de galerie observés. Cela limite le diagnostic post-incident ; activer l'observabilité en production nécessiterait une décision séparée sur la collecte, la rétention et les coûts. Aucun réglage n'a été changé.
- Le script admin capturé expose les routes applicatives `/api/photos`, `/api/comparisons`, `/api/reviews` et `/api/review-submissions`. Il écrit des données de comparateur, d'avis et de soumissions dans R2. Tout test doit donc être fait avec le bucket preview et des données de test, jamais contre la production.


## Mise à jour — rapprochement avec le compte rendu d'incident fourni par l'utilisateur

Le fichier de référence `probleme-pages-admin.txt` fourni le 23/12/2026 apporte une précision fonctionnelle qui doit primer sur les formulations plus prudentes de l'audit initial : après le retour à la version 20, l'utilisateur a confirmé le fonctionnement réel des éléments suivants :
- 10 photos de galerie affichées ;
- 5 avis clients affichés ;
- compteurs et note moyenne présents ;
- comparateur Avant / Après présent ;
- réglages de recadrage du comparateur présents ;
- commandes de gestion des photos et des avis présentes.

La version 20 est donc le dernier état fonctionnel confirmé par l'utilisateur, et pas un état à reconstruire en retirant d'office le comparateur. La stratégie correcte est de préserver toutes ces fonctions et de diagnostiquer la différence exacte entre les versions, sans présumer que le comparateur est la cause racine. Toute nouvelle implémentation du comparateur doit être isolée et testée séparément, mais la fonctionnalité existante ne doit pas être supprimée du périmètre de référence.

## Mise à jour — cartographie Cloudflare relue le 23/12/2026 à 19:38 UTC

Lecture directe des architectures déployées :
- `aspirauto-gallery-admin` : version 20 à 100 %, binding R2 `GALLERY_BUCKET` vers `aspirauto-galerie` ; logs et traces désactivés.
- `aspirauto-gallery-public` : version active identifiée par Cloudflare, binding `GALLERY_BUCKET` vers `aspirauto-galerie` ; logs et traces désactivés.
- `aspirauto-gallery-admin-preview` et `aspirauto-gallery-public-preview` : tous deux liés à `aspirauto-galerie-preview`, et non au bucket de production.
- `site-aspir-auto` : domaine racine et www actifs ; journaux activés, previews activés.

Cette cartographie confirme que les deux Workers de prévisualisation galerie partagent le même bucket preview. Le contenu de ce bucket n'est pas un clone des données de production ; il ne permet donc pas, en l'état, une recette complète de l'administration.

## Mise à jour — contrat API public observé dans la source archivée

La source archivée du Worker public expose en lecture les routes `/api/reviews`, `/api/comparisons/active`, `/api/photos`, `/comparison/{nom-fichier}` et `/photo/{nom-fichier}`. Elle accepte également les dépôts d'avis clients via `POST /api/review-submissions`. Les réponses publiques utilisent CORS `Access-Control-Allow-Origin: *` ; cela est cohérent avec une API destinée au site public, mais le formulaire d'avis doit être protégé contre l'abus (honeypot observé, pas de limitation de débit démontrée dans cette source).

La source archivée de l'administration contient les opérations d'écriture galerie, comparateur et avis. Toutefois, la capture Cloudflare disponible n'est pas certifiée comme le bundle exact de la version 20 : elle sert à l'analyse statique uniquement et ne doit pas être redéployée. Le code public archivé ne prouve pas non plus à lui seul que le front-end actuellement servi appelle exactement les mêmes routes.

## Mise à jour — sécurité du répertoire d'assets

Le fichier `.assetsignore` de la branche de maintenance contient désormais les exclusions `.git`, `.wrangler`, `/backups/**`, `/documentation/**` et `/workers/**`. Ces règles visent à empêcher l'inclusion des archives internes dans le répertoire d'assets configuré à la racine. La modification reste non déployée ; il reste impératif de vérifier le contenu exact du build Workers Builds avant toute fusion ou publication.

## Décisions de sécurité maintenues

- Ne pas supprimer les versions historiques Cloudflare : elles constituent des références de diagnostic et de rollback ; aucune opération de suppression de versions individuelles n'est prévue dans l'API utilisée pendant cet audit.
- Ne pas fusionner la PR #24 tant que le build et l'exclusion effective des répertoires internes n'ont pas été vérifiés.
- Ne pas supprimer les Workers preview avant d'avoir établi les dépendances Access, les URLs consommées par les pages et les éventuels usages manuels.
- Ne pas activer les logs sans examiner au préalable les données personnelles susceptibles d'être journalisées, la rétention et les coûts éventuels.
- Ne pas modifier le Worker admin de production dans le cadre de cet audit.


## Correction SEO mineure identifiée pendant la revue des pages

La page `deposer-un-avis.html` portait une meta description copiée de la FAQ. Elle a été corrigée sur la branche de maintenance avec une description correspondant à la demande de dépôt d'avis. Aucun déploiement en production n'a été effectué. La vérification SEO des autres pages reste une revue de cohérence textuelle, pas un audit complet des données structurées ou de l'indexation.


## Vérification statique du contrat du comparateur — 23/12/2026

La lecture croisée du HTML d'accueil de `main`, de la source publique archivée et de la capture admin a permis de confirmer la cohérence statique suivante :
- L'accueil consomme `GET /api/comparisons/active` sur le Worker public et attend `comparison.beforeUrl`, `comparison.afterUrl`, `beforeCrop` et `afterCrop`.
- Le Worker public renvoie ces champs depuis `comparisons/index.json` et sert les images sous `/comparison/{nom-fichier}`.
- L'administration charge ses API sur son propre Worker (chemins relatifs `/api/...`) et charge les images via le Worker public.
- La capture admin comprend les opérations de lecture/écriture/suppression du comparateur et les paramètres de recadrage `x`, `y`, `z`, `r` ; le Worker public restitue les valeurs par défaut si les paramètres sont absents.

Cette cohérence de contrat est un bon signe, mais ce n'est pas un test d'exécution ni une preuve que la capture admin correspond exactement au bundle version 20. Aucun POST/DELETE n'a été exécuté contre la production. Les tests HTTP et navigateur restent non réalisés : l'environnement d'exécution de cet audit ne parvient pas à résoudre les domaines publics (échec DNS local) et l'outil de consultation web ne peut pas ouvrir ces endpoints Workers. Ne pas interpréter cette limitation d'accès de l'audit comme une panne du site.


## Nettoyage de l'archive source admin

La copie `workers/aspirauto-gallery-admin/src/index.js` était incomplète (troncature constatée à la lecture GitHub) et son nom pouvait laisser croire à tort qu'il s'agissait du point d'entrée de référence. Elle a été retirée de la branche de maintenance. La capture complète `index-live-content-snapshot-2026-12-23.js` est conservée uniquement comme pièce d'analyse, avec sa réserve explicite : bundle exact de la version 20 non certifié. Aucun de ces fichiers d'archive n'est un candidat au déploiement.


## Contrôles structurels ajoutés — 23/12/2026

Ajout sur la branche de maintenance de `tests/validate_site.py` et du workflow GitHub Actions `.github/workflows/site-validation.yml`. Le script contrôle la présence des 12 pages de référence, leurs balises title et meta description, la structure du sitemap et les exclusions `.assetsignore` des répertoires internes. Il ne fait aucun déploiement et n'appelle aucune API d'écriture.

Contrôle manuel indépendant effectué sur les 12 fichiers HTML de la branche : les 12 pages existent et chacune possède une balise title et une meta description. Le sitemap contient 12 URL et les 12 fichiers HTML correspondants existent dans la branche. Le script automatisé n'a pas encore eu son premier run GitHub Actions : le workflow vient d'être ajouté dans la branche de PR, et l'exécution PR ne sera effective qu'après activation du workflow sur la branche de base. Le preview Cloudflare associé à la PR a été signalé comme déployé par le bot Workers Builds ; l'URL de preview n'a pas pu être ouverte par l'outil de consultation disponible, donc son rendu visuel n'est pas certifié.

## Limites d'accès aux protections GitHub

Le dépôt autorise le compte connecté à administrer le dépôt, mais l'API GitHub de lecture des protections de branche a répondu 404 via la connexion disponible, et aucun outil d'écriture de règles de protection n'est exposé par cette connexion. La protection de `main` n'a donc pas été modifiée. À mettre en place depuis les paramètres GitHub du dépôt ou via une connexion disposant des droits d'administration API : exiger une PR pour modifier `main`, empêcher les force-push et suppressions, et exiger le succès du workflow de validation après son premier run.


## Vérification approfondie de la version 20 — 23/12/2026, 19:46 UTC

Lecture directe de l'API Cloudflare : la version `74394c45-3d01-43c6-a599-05f8766b0ac3` est bien identifiée comme la version numéro 20 du Worker `aspirauto-gallery-admin`, créée le 23/12/2026 à 14:09:03 UTC. Sa métadonnée de version indique un script avec gestionnaire `fetch`, compatibilité `2026-12-22`, et un binding R2 `GALLERY_BUCKET` vers `aspirauto-galerie`. Le diagramme d'architecture consulté à 19:46 UTC confirme que cette version 20 reçoit 100 % du trafic.

La liste des versions conserve également les versions 21 à 29, créées après la version 20, mais elles ne sont pas affectées au trafic actif selon le déploiement observé. Cela confirme qu'il faut distinguer les versions téléversées et la version réellement active.

**Limite déterminante :** l'endpoint Cloudflare de lecture des métadonnées d'une version précise retourne son identifiant, son numéro, ses métadonnées, ses ressources et son ETag, mais pas le contenu du code. L'endpoint de téléchargement du script retourne le contenu courant du Worker, sans paramètre permettant de sélectionner un `version_id`. Il ne permet donc pas de certifier que le fichier téléchargé correspond au bundle de la version 20. La capture actuelle de 48 403 caractères reste une photographie du contenu courant non attribuable avec certitude à la version 20. Son ETag calculé précédemment ne correspondait pas à l'ETag de script de la version 20. Elle est conservée à titre d'analyse uniquement et ne doit pas être redéployée.

**Décision :** ne pas tenter de reconstituer ou de redéployer la version 20 à partir de cette capture. Poursuivre la recherche d'une copie originale issue de l'environnement ayant produit la version 20 (ordinateur/projet de développement, historique de déploiement, archive Wrangler ou export conservé). En attendant, la version 20 reste l'état de production à préserver.

## Revue des fichiers de la PR — 23/12/2026

La comparaison GitHub entre `main` et la branche de maintenance montre 12 fichiers modifiés/ajoutés. Les trois fichiers de configuration Cloudflare, le manifeste R2 et la capture du Worker ont été inspectés pour les motifs usuels de clés privées, jetons, mots de passe et secrets en clair : aucun motif suspect n'a été détecté par le contrôle textuel. Ce contrôle n'est pas un audit exhaustif de secrets et ne remplace pas un scanner spécialisé. Les configurations contiennent des métadonnées de déploiement et des identifiants de ressources ; elles restent des documents internes et doivent rester exclues des assets publics.

Le contrôle GitHub Actions de validation structurelle a terminé avec succès sur la PR. Le commit de documentation ajouté après ce premier run n'a pas encore été testé par un nouveau run au moment de cette note ; un nouveau run est attendu automatiquement après le push.
