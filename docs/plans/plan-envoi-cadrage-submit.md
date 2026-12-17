# Plan — envoi du dossier de cadrage (`POST /cadrage/submit`)

Estimé : à définir · Réel : — · Liste : project-operating-system · Mis à jour : 2026-12-17 · Statut : D4 tranchée le 2026-12-09 (option C) ; étapes 1 à 3 faites, étape 4 (middleware) à lancer

## TL;DR

L'envoi direct du dossier par le client est prévu par la décision D4 du plan global et par l'ADR-010 du dépôt Productivity (formulaire → nextcloud-middleware → SQLite → note et tâche Nextcloud). Depuis le 2026-12-07, une règle plus récente le contredit : les données d'un client restent en local, sur les trois axes (stockage, traitement, écriture), dans le coffre privé (amendement du 2026-12-07 de l'ADR-018 de Productivity). L'ADR-010 tel quel ferait stocker le dossier sur le serveur du middleware et dans Nextcloud, et mettrait le nom du client dans le titre d'une tâche, donc dans l'instantané quotidien des tâches publié sur GitHub.

Décision du 2026-12-09 : une **boîte aux lettres scellée**. La page chiffre le dossier dans le navigateur avec une clé publique ; le middleware ne garde qu'un fichier illisible et crée dans Nextcloud une tâche neutre (« Cadrage reçu — réf. R-… », sans nom) ; le dossier n'est déchiffré que sur le poste, puis rangé dans le coffre. Jusqu'à la mise en service, le client continue d'envoyer son fichier JSON.

Ce document est un plan seulement : nextcloud-middleware se déploie à la fusion, son code passera par un prompt ; le code de cette page s'écrira après accord sur ce plan.

## Sommaire

1. Ce qui existe
2. Point ouvert D4 : envoi direct contre « données client en local »
3. Contrat proposé (option retenue)
4. Étapes, par dépôt
5. Points à vérifier
6. Hors périmètre

## 1. Ce qui existe

| Élément | Source | État |
|---------|--------|------|
| Format du dossier, version 1 | `docs/schema-cadrage-v1.md` | En service (GT3, 2026-12-08). Déclaré contrat du futur envoi. |
| Architecture de réception | Productivity, `docs/decisions/ADR-010-reception-cadrages-clients.md` (2026-06-07, accepté) | CORS en liste blanche, honeypot, jeton de délai signé HMAC, limitation par IP, validation Pydantic, SQLite avant Nextcloud, note brute + tâche « Traiter le cadrage de [Client] ». Contrat « à définir avant codage ». |
| Données privées | Productivity, ADR-018, amendement du 2026-12-07 ; `docs/claude-ai/projets-claude-ai.md` §5 et §6 | Données d'un client : classe Local au repos, traitée et écrite ; coffre `~/Coffres/Freelance/Clients/<code client>/`. Un serveur ne compte comme Local que pour une donnée chiffrée qu'il ne peut pas lire (ADR-018, D1). |
| Instantané des tâches | Productivity, ADR-013 ; ADR-018 registre n° 4 | Les titres des tâches ouvertes sont publiés chaque jour dans un dépôt GitHub privé (hors UE). |
| Écritures Nextcloud | Productivity, ADR-018 D4 | Tout nouvel acteur automatisé écrit à travers le middleware, avec un jeton et un périmètre propres. Effet cliquet (D3) : un nouveau flux ne va pas vers une classe plus permissive que sa cible sans décision datée. |
| Conservation | `docs/decisions/ADR-003-conservation-des-donnees-client.md` (plan global, D6) | 3 ans après le dernier contact, en local, hors dépôt. |

## 2. Point ouvert D4 : envoi direct contre « données client en local »

**Le chantier et son but.** Permettre au client d'envoyer son dossier depuis la version client, sans pièce jointe à gérer, et que le dossier arrive chez le prestataire sans se perdre.

**Ce que la décision débloque.** Le contrat de l'endpoint (tâche ouverte « Définir le contrat de `POST /cadrage/submit` », portefeuille de Productivity), puis le code du middleware et du bouton d'envoi.

**Le conflit.** L'ADR-010 stocke le dossier en clair sur le serveur du middleware (SQLite) et dans Nextcloud (note brute), et met le nom du client dans un titre de tâche. Les trois écritures sortent de la classe Local ; la troisième part en plus sur GitHub par l'instantané. L'effet cliquet de l'ADR-018 interdit ce nouveau flux sans décision datée.

### Options

| Option | Ce qui se passe | Conforme à la règle « local » | Coût | Conséquences |
|--------|-----------------|------------------------------|------|--------------|
| **A. ADR-010 tel quel** | Dossier en clair : SQLite du middleware, note Nextcloud, tâche au nom du client | Non. Demande un amendement daté de l'ADR-018 qui accepte un écart | Le plus faible en code | Données client hors du poste, nom du client dans l'instantané GitHub. Contraire à la décision du 2026-12-07. |
| **B. Pas d'endpoint, envoi du fichier par le client** | Le client enregistre son fichier JSON et l'envoie par le canal de son choix (aujourd'hui la règle d'attente de D4) | Partiellement : le fichier transite par la messagerie des deux côtés, en clair | Nul | Pièce jointe à gérer par le client ; dépend de sa messagerie ; aucune trace dans le flux de tâches. |
| **C. Boîte aux lettres scellée (recommandée)** | La page chiffre le dossier avec une clé publique ; le middleware stocke un fichier illisible ; tâche neutre dans Nextcloud ; relève et déchiffrement sur le poste ; rangement dans le coffre | Oui : chiffré, le serveur reste Local au sens de l'ADR-018 D1 ; Nextcloud et GitHub ne voient qu'une référence | Moyen : chiffrement dans la page (API Web Crypto du navigateur, sans dépendance), relève sur le poste | Le serveur ne peut plus valider le contenu, seulement l'enveloppe ; la clé privée devient un point critique (perte = dossiers illisibles). |
| **D. Abandonner l'envoi direct** | Retrait de D4 et de l'ADR-010 | Oui | Nul | Le besoin initial (éviter la pièce jointe) n'est pas couvert. |

**Décision du 2026-12-09 : C, avec B comme mode d'attente** (recommandation suivie). C est la seule option qui garde l'envoi direct sans contredire la règle du 2026-12-07, et elle reste dans l'esprit de l'ADR-010 (pas de service tiers, rien perdu si Nextcloud est indisponible). B reste en service tant que le domaine, le déploiement et le middleware ne sont pas prêts, et comme repli si l'envoi échoue. A n'est pas recommandée : elle crée un écart nouveau, contraire à l'effet cliquet.

**Ce que la décision change ailleurs.** L'ADR-010 vit dans Productivity, où ce dépôt n'écrit pas : l'option C demande un amendement de l'ADR-010 (destination et stockage), à écrire côté Productivity. Côté cadrage-client, la ligne D4 du plan global renvoie à ce plan.

## 3. Contrat proposé (option retenue)

Hypothèse de travail, à valider avant le code (étapes 3 et 4). Le dossier reste exactement celui de `docs/schema-cadrage-v1.md` ; il est seulement scellé avant l'envoi.

### Parcours

1. À l'ouverture de la version client (`?mode=client`), la page demande un jeton : `GET /cadrage/token` → `{ token, expiresAt }`. Le jeton est le jeton de délai signé HMAC de l'ADR-010 (une page statique n'a pas de session serveur).
2. Le client clique « Envoyer mon dossier ». La page construit le dossier version 1 (mode `client`), le valide comme à l'enregistrement, puis le chiffre.
3. `POST /cadrage/submit` avec l'enveloppe scellée ci-dessous.
4. Le middleware vérifie l'enveloppe, écrit le fichier scellé sur disque (avant tout appel externe, comme l'ADR-010), répond avec une référence, puis crée la tâche de triage.
5. Sur le poste, une commande de relève télécharge les fichiers scellés, les déchiffre, les range dans `~/Coffres/Freelance/Clients/<code client>/` (code attribué par le prestataire au rangement) et accuse la relève ; le middleware efface alors le fichier scellé.

### Enveloppe scellée

```json
{
  "format": "cadrage-client-sealed",
  "schemaVersion": 1,
  "token": "<jeton de délai>",
  "email_confirm": "",
  "sealed": {
    "alg": "ECDH-P256+HKDF-SHA256+AES-256-GCM",
    "keyId": "<empreinte de la clé publique>",
    "epk": "<clé publique éphémère, JWK>",
    "salt": "<base64url, 32 octets>",
    "iv": "<base64url, 12 octets>",
    "ciphertext": "<base64url du dossier version 1>"
  }
}
```

- `email_confirm` est le honeypot de l'ADR-010 : rempli = refus silencieux (réponse 202 sans stockage).
- Le chiffrement se fait avec l'API Web Crypto du navigateur, sans bibliothèque (règle « zéro dépendance » du dépôt). Le choix exact de la courbe se vérifie à l'étape 3 contre les navigateurs visés.
- La clé publique est écrite dans la page (elle n'est pas secrète) ; `keyId` permet de changer de clé sans casser les envois en cours. `keyId` est l'empreinte RFC 7638 de la clé publique (SHA-256 du JWK canonique `crv`, `kty`, `x`, `y`, en base64url).
- Scellement, à refaire à l'identique à la relève : une paire ECDH P-256 éphémère par envoi (`epk` ne porte que `kty`, `crv`, `x`, `y`) ; secret partagé de 256 bits ; clé AES-256-GCM dérivée par HKDF-SHA-256 avec `salt` et le contexte (`info`) `cadrage-client-sealed/v1` ; chiffrement AES-GCM avec `iv`, étiquette de 128 bits en fin de `ciphertext`, et pour données associées la chaîne UTF-8 `alg|keyId|schemaVersion` (exemple : `ECDH-P256+HKDF-SHA256+AES-256-GCM|<keyId>|1`). Une enveloppe dont un de ces trois champs a changé ne se déchiffre pas.
- Le texte chiffré est le dossier version 1 en JSON UTF-8. Un exemple figé (clé de test, enveloppe, dossier attendu) est dans `tests/fixtures/sealed-v1.json`.
- Taille maximale de l'enveloppe : 256 Kio (262 144 octets), même valeur dans la page (contrôle avant l'envoi) et sur le serveur (413).
- CORS : la page lit le code de réponse, le corps JSON et l'en-tête `Retry-After` ; le serveur doit donc exposer cet en-tête (`Access-Control-Expose-Headers: Retry-After`). La page n'envoie ni cookie ni identifiant (`credentials: omit`).
- Le dossier n'est jamais envoyé en clair, même en secours : en cas d'échec, la page propose d'enregistrer le fichier (option B).

### Réponses

| Code | Cas | Corps |
|------|-----|-------|
| 202 | Reçu et stocké (ou honeypot rempli) | `{ "ref": "R-AAAAMMJJ-xxxx" }` à montrer au client |
| 400 | Enveloppe mal formée, champ manquant | `{ "error": "invalid_envelope" }` |
| 403 | Jeton absent, expiré, déjà utilisé ou envoi trop rapide | `{ "error": "invalid_token" }` |
| 409 | `keyId` inconnu (page obsolète) | `{ "error": "unknown_key" }` |
| 413 | Enveloppe au-delà de la taille maximale | `{ "error": "too_large" }` |
| 415 | Pas `application/json` | `{ "error": "unsupported_media_type" }` |
| 422 | `format` ou `schemaVersion` non reconnu | `{ "error": "unsupported_version" }` |
| 429 | Limite par IP atteinte | `{ "error": "rate_limited" }`, en-tête `Retry-After` |
| 503 | Stockage indisponible | `{ "error": "unavailable" }` ; la page propose l'enregistrement du fichier |

### Côté Nextcloud

Une seule écriture : la tâche de triage « Cadrage reçu — réf. R-AAAAMMJJ-xxxx », liste project-operating-system, sans nom, sans contenu. Plus de note brute : l'archive fidèle est le fichier déchiffré dans le coffre. Le titre ne contient aucune donnée de client, il peut donc figurer dans l'instantané.

### Relève

- Deux routes réservées au poste, avec un jeton propre (ADR-018 D4) : `GET /cadrage/inbox` (liste et fichiers scellés) et `DELETE /cadrage/inbox/{ref}` (accusé de relève).
- Durée maximale sur le serveur sans relève : 30 jours, puis effacement et alerte (`docs/decisions/ADR-004-envoi-du-dossier-client.md`).

## 4. Étapes, par dépôt

| # | Étape | Dépôt | Qui écrit | Dépend de |
|---|-------|-------|-----------|-----------|
| 1 | Trancher D4 : fait le 2026-12-09, option C | — | Décision du mainteneur | — |
| 2 | Fait le 2026-12-09 (Productivity, d703369). Amender l'ADR-010 : stockage scellé, tâche neutre, plus de note brute, relève ; noter l'origine autorisée définitive (le domaine de l'outil, plus `bengogithub.github.io`) | Productivity | Prompt Claude IDE | 1 |
| 3 | Fait le 2026-12-09 (#21, a071923). Bouton « Envoyer mon dossier » dans la version client : jeton, scellement Web Crypto, messages par code de réponse, repli sur l'enregistrement du fichier ; mention RGPD et durée D6 au moment de l'envoi | cadrage-client (`cadrage-client.html` seul) | Fil, après accord sur un plan de code (plan : `docs/plans/plan-code-bouton-envoi.md`) | 1 ; tests contre un faux serveur possibles avant 4 |
| 4 | Routes `GET /cadrage/token`, `POST /cadrage/submit`, `GET` et `DELETE /cadrage/inbox`, stockage des fichiers scellés, tâche neutre, CORS, honeypot, limitation par IP, purge | nextcloud-middleware | Prompt Claude dev (le dépôt se déploie à la fusion) | 2 |
| 5 | Commande de relève et de déchiffrement sur la station, clé privée hors de tout dépôt, rangement dans le coffre | À décider (défaut proposé : script dans Productivity, lancé sur la station) | Prompt Claude IDE | 4 |
| 6 | Génération de la paire de clés sur la station, clé publique copiée dans la page, sauvegarde de la clé privée | Poste | Geste du mainteneur | 3, 5 |
| 7 | Essai de bout en bout avec un dossier fictif | Tous | Prompt Claude IDE | 2 à 6, domaine et déploiement de l'outil |

Les étapes 3 et 4 portent le même contrat (section 3) : un changement d'un côté se reporte d'abord ici.

## 5. Points à vérifier

- **Hébergement du middleware.** Réglé le 2026-12-09 : nextcloud-middleware tourne sur un VPS Scaleway, région Berlin, hôte `middleware-prod` (ADR-018 de Productivity, contexte ; registre des accès), pas sur o2switch. L'outil (o2switch) et l'endpoint sont donc sur deux hôtes distincts : origine CORS, proxy et adresse de l'endpoint à fixer avant l'étape 4.
- **Origine autorisée.** L'ADR-010 cite `https://bengogithub.github.io` et `client.html` ; la version client est aujourd'hui `cadrage-client.html?mode=client`, et l'outil doit passer sur `cadrage.<domaine>.fr` (D3), domaine pas encore acheté.
- **Sauvegarde de la clé privée.** Perdre la clé rend les dossiers en attente illisibles ; la sauvegarde chiffrée du coffre (ADR-018, amendement du 2026-12-07) n'est pas encore en place.
- **Validation du contenu.** Le serveur ne voit plus le dossier : la validation se fait dans la page avant scellement et à la relève sur le poste. Un dossier invalide n'apparaît qu'à la relève.
- **Navigateurs visés.** Vérifier sur la documentation de l'API Web Crypto que l'algorithme retenu est disponible sur les navigateurs et téléphones des clients, dictée vocale comprise (GT5).

## 6. Hors périmètre

- Le code (cette page, le middleware, la relève) : chaque étape a son plan de code ou son prompt.
- Les écritures dans Nextcloud et dans Productivity : par prompt Claude IDE, après accord.
- La carte Deck en pipeline : toujours différée (ADR-010).
- Les données d'un client réel : aucune n'entre dans ce dépôt, essais avec un dossier fictif seulement.
