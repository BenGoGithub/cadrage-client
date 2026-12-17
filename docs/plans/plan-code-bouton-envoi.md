# Plan de code — bouton « Envoyer mon dossier » (version client)

Estimé : à définir · Réel : — · Liste : project-operating-system · Mis à jour : 2026-12-17 · Statut : fait, fusionné le 2026-12-09 (#21, a071923)

## TL;DR

Étape 3 de `docs/plans/plan-envoi-cadrage-submit.md` (option C, boîte aux lettres scellée), côté page seulement. La version client gagne un bouton « Envoyer mon dossier » qui construit le dossier version 1, le valide, le scelle dans le navigateur (API Web Crypto, sans bibliothèque) et l'envoie à `POST /cadrage/submit`. Le dossier ne part jamais en clair : à chaque échec, la page propose « Enregistrer mon dossier » (option B).

Le bouton reste caché tant que l'adresse du middleware et la clé publique ne sont pas renseignées dans la page : le code peut être fusionné et publié avant le middleware, sans rien changer pour le client. Le middleware (étape 4), la relève (étape 5) et la paire de clés (étape 6) restent à part.

## Sommaire

1. Périmètre
2. Configuration et activation
3. Scellement dans le navigateur
4. Parcours dans la page
5. Gestion des erreurs
6. Découpage du code
7. Tests
8. Commits prévus
9. Points ouverts

## 1. Périmètre

| Dans ce plan | Hors de ce plan |
|--------------|-----------------|
| `cadrage-client.html` (seul fichier à logique, règle du dépôt) | nextcloud-middleware (étape 4, prompt Claude dev) |
| `tests/` : tests du scellement et du parcours contre un faux serveur | Commande de relève et de déchiffrement (étape 5) |
| Précisions du contrat dans `plan-envoi-cadrage-submit.md` §3 (sel, contexte HKDF, données associées) | Génération et sauvegarde de la vraie paire de clés (étape 6, geste du mainteneur) |
| `README.md` et `docs/schema-cadrage-v1.md` : une phrase chacun sur l'envoi | Adresse définitive de l'endpoint (domaine pas acheté, hébergement du middleware à confirmer) |

Le mode interne ne change pas : le bouton porte `data-only="client"`.

## 2. Configuration et activation

Un seul objet de configuration en tête du script, à côté de `FILE_FORMAT` :

```js
const SUBMIT = {
  endpoint:  '',    // e.g. 'https://<middleware>/cadrage' — empty = sending disabled
  publicKey: null,  // ECDH P-256 public key as JWK (not secret)
  keyId:     '',    // RFC 7638 thumbprint of publicKey
  maxBytes:  262144,
  timeoutMs: 20000,
};
```

Le bouton n'apparaît que si les trois conditions sont réunies : mode client, `endpoint` et `publicKey` renseignés, `crypto.subtle` disponible (contexte sécurisé : HTTPS ou `localhost`). Sinon la page reste exactement celle d'aujourd'hui, pied de page compris (« rien n'est envoyé sur un serveur »). Quand l'envoi est actif, ce pied de page devient « Vos réponses restent sur votre appareil jusqu'à ce que vous choisissiez de les envoyer ; l'envoi est chiffré » (texte dans `MODES`, à relire).

`keyId` est l'empreinte RFC 7638 de la clé publique : elle se recalcule à l'identique côté poste (Python, `cryptography`), sans convention maison. La page vérifie au chargement que `keyId` correspond à `publicKey` ; une incohérence cache le bouton et écrit un avertissement dans la console.

## 3. Scellement dans le navigateur

Schéma « ECIES » standard, tout en Web Crypto natif :

1. Générer une paire ECDH P-256 éphémère (une par envoi).
2. `deriveBits` ECDH entre la clé éphémère privée et la clé publique du prestataire → secret partagé de 256 bits.
3. HKDF-SHA-256 sur ce secret → clé AES-256-GCM. Sel : 32 octets aléatoires, envoyés avec l'enveloppe. Contexte (`info`) : `cadrage-client-sealed/v1`.
4. AES-GCM avec un IV aléatoire de 12 octets. Données associées (AAD) : la chaîne `alg|keyId|schemaVersion`, pour qu'une enveloppe dont on aurait changé ces champs ne se déchiffre pas.
5. Texte chiffré = le dossier version 1 sérialisé en JSON UTF-8, identique au fichier d'« Enregistrer mon dossier ».

La clé éphémère privée n'est jamais exportée et disparaît avec la fonction. Le format de `sealed` reste celui du contrat (`alg`, `keyId`, `epk` en JWK, `iv`, `ciphertext`), avec un champ de plus : `salt` (base64url). Ce champ, le contexte HKDF et les AAD s'ajoutent d'abord au §3 du plan d'envoi (règle « un changement se reporte d'abord ici »), dans la même pull request que ce plan.

Pourquoi P-256 plutôt que X25519 : ECDH P-256, HKDF et AES-GCM sont dans Web Crypto depuis des années sur tous les navigateurs courants, mobiles compris ; X25519 n'y est arrivé que récemment. La vérification sur les tableaux de compatibilité reste la première tâche du code (point ouvert 1).

## 4. Parcours dans la page

1. **Chargement (mode client, envoi actif).** La page demande un jeton : `GET {endpoint}/token`. Elle le garde en mémoire (jamais dans `localStorage`) et le redemande en silence une minute avant `expiresAt`. Échec : le bouton reste visible ; le jeton sera redemandé au clic.
2. **Clic sur « Envoyer mon dossier ».** `flushSave()`, puis construction du dossier par la même fonction que l'enregistrement, puis contrôle par `caseFileError()` (mêmes règles qu'à l'ouverture d'un fichier). Un dossier vide (aucun champ rempli) est refusé avec un message.
3. **Consentement.** Une confirmation rappelle ce qui part, à qui, pourquoi et pour combien de temps (3 ans après le dernier contact, décision D6), et que le dossier est chiffré. Texte dans `MODES`, à relire avant la fusion. Refus = rien ne part.
4. **Envoi.** Bouton désactivé et libellé « Envoi en cours… » ; scellement ; contrôle de taille ; `POST {endpoint}/submit` en `application/json`, `credentials: 'omit'`, délai maximal `timeoutMs` (`AbortSignal.timeout`). Le champ `email_confirm` (honeypot) est un vrai champ caché du formulaire, vide pour un humain.
5. **Réponse 202.** Message « Dossier envoyé, référence R-… » à garder par le client. La page retient la référence et la date dans `localStorage` (clé `cadrage_client_last_submit`, aucune donnée du client). Un nouvel envoi plus tard demande confirmation (« déjà envoyé le … sous la référence …, envoyer cette nouvelle version ? »).

Les messages s'affichent dans une zone de statut sous la barre d'actions (`role="status"`, `aria-live="polite"`), pas dans une fenêtre bloquante, sauf la confirmation du point 3 qui reprend `confirm()` comme le reste de la page.

## 5. Gestion des erreurs

Une table `SUBMIT_MESSAGES` dans `MODES.client`, clé = code d'erreur du contrat. Chaque échec affiche son message et un bouton « Enregistrer mon dossier » dans la zone de statut ; la saisie n'est jamais touchée.

| Cas | Détection | Message (idée) | Action de la page |
|-----|-----------|----------------|-------------------|
| Hors ligne, coupure, délai dépassé | `fetch` rejeté, `TimeoutError` | L'envoi n'a pas abouti. Vérifiez votre connexion et réessayez, ou enregistrez votre dossier. | Bouton réactivé |
| 400 `invalid_envelope`, 422 `unsupported_version` | code | La page n'est plus à jour : rechargez-la puis réessayez. | Proposer le rechargement |
| 403 `invalid_token` | code | Session expirée : réessayez dans quelques secondes. | Nouveau jeton demandé aussitôt |
| 409 `unknown_key` | code | Même message que 400 | Proposer le rechargement |
| 413 `too_large`, ou taille locale > `maxBytes` | code ou contrôle avant envoi | Votre dossier est trop volumineux pour l'envoi : enregistrez-le et envoyez-nous le fichier. | Aucune requête si détecté avant |
| 415 | code | Message générique | — |
| 429 `rate_limited` | code + `Retry-After` | Trop d'envois depuis votre connexion : réessayez dans N minutes. | Bouton désactivé pendant N |
| 503, 5xx, code inconnu, corps illisible | code | Le service est indisponible pour le moment : enregistrez votre dossier et envoyez-nous le fichier. | — |
| Échec du scellement | exception Web Crypto | Message générique ; trace en console sans contenu | Rien ne part |

Règles transverses : aucune donnée du client dans la console ni dans les messages ; une seule requête à la fois (double clic sans effet) ; jamais de nouvel essai automatique d'un `POST`.

## 6. Découpage du code

Tout dans `cadrage-client.html`, une nouvelle section `// ── Submission (sealed) ──` après « Case file (JSON) ».

| Élément | Rôle |
|---------|------|
| `buildCaseFile()` | Extraite de `downloadCaseFile()` (DRY) : enveloppe version 1, utilisée par l'enregistrement et l'envoi. |
| `submitEnabled()` | Les trois conditions du §2. |
| `sealCaseFile(caseFile, publicJwk, keyId)` | Fonction pure (asynchrone) : dossier → objet `sealed`. Seule à toucher Web Crypto. |
| `jwkThumbprint(jwk)` | Empreinte RFC 7638, pour le contrôle de `keyId`. |
| `fetchToken()` | Jeton et rafraîchissement. |
| `submitCaseFile()` | Parcours du §4 : contrôles, consentement, scellement, envoi, lecture de la réponse. |
| `submitErrorKey(outcome)` | Réponse ou exception → clé de `SUBMIT_MESSAGES`. |
| `showSubmitStatus(key, extra)` | Zone de statut et bouton de repli. |

Constantes nouvelles en anglais (commentaires et docstrings en anglais, règle du dépôt), textes visibles en français dans `MODES`. Aucune dépendance ajoutée à la page.

## 7. Tests

Même cadre que l'existant : `node:test` + Playwright (`npm test`), valeurs fictives seulement. Nouveau fichier `tests/envoi.test.mjs`.

**Faux serveur.** Les tests génèrent une paire de clés de test en Node (`crypto.webcrypto`), écrivent une copie temporaire de la page avec `SUBMIT` renseigné (adresse `https://middleware.test/cadrage`), et répondent aux requêtes par `page.route()` avec l'en-tête CORS. Aucune vraie clé, aucun vrai serveur.

| # | Test |
|---|------|
| 1 | Mode interne : pas de bouton d'envoi. |
| 2 | Mode client sans configuration : pas de bouton, pied de page inchangé, aucune requête réseau. |
| 3 | `keyId` incohérent : pas de bouton. |
| 4 | Aller-retour : le corps envoyé se déchiffre en Node avec la clé privée de test et donne exactement le fichier d'« Enregistrer mon dossier » (hors `exportedAt`). |
| 5 | Le corps envoyé ne contient aucune valeur saisie en clair ; deux envois donnent des `epk`, `salt` et `iv` différents. |
| 6 | AAD : une enveloppe dont on change `keyId` ne se déchiffre plus. |
| 7 | Jeton demandé au chargement, présent dans l'envoi ; jeton expiré redemandé avant l'envoi. |
| 8 | Consentement refusé : aucune requête `POST`. |
| 9 | Double clic : une seule requête. |
| 10 | 202 : référence affichée et retenue ; nouvel envoi = confirmation. |
| 11 | Chaque code (400, 403, 409, 413, 415, 422, 429, 503, inconnu) et la coupure réseau : bon message, bouton de repli, saisie intacte. |
| 12 | 429 avec `Retry-After` : bouton désactivé le temps indiqué. |
| 13 | Dossier trop gros ou vide : aucune requête. |
| 14 | Les 16 tests existants passent toujours. |

**Vecteur de test.** Le test 4 écrit aussi un exemple figé (`tests/fixtures/sealed-v1.json` : clé privée de test marquée comme telle, enveloppe, dossier fictif attendu). Il servira à la relève (étape 5) pour vérifier son déchiffrement sans navigateur.

## 8. Commits prévus

Sur une branche `claude/bouton-envoi` depuis `actualisation` à jour, pull request vers `actualisation`, sans fusion. Documentation et code dans des commits séparés.

1. `docs: préciser le scellement de l'enveloppe d'envoi` (plan d'envoi §3 : `salt`, contexte HKDF, AAD).
2. `refactor: extraire la construction du dossier JSON`.
3. `feat: sceller le dossier dans le navigateur` + tests 4 à 6.
4. `feat: ajouter le bouton d'envoi du dossier en version client` + tests 1 à 3 et 7 à 13.
5. `docs: décrire l'envoi chiffré dans le README et le schéma`.

## 9. Points ouverts

1. **Navigateurs.** Vérifier sur MDN et caniuse que `ECDH` P-256, `HKDF` et `AES-GCM` sont disponibles sur les navigateurs visés, mobiles compris, avant le commit 3. Sinon : bouton caché sur ces navigateurs (repli B), pas de bibliothèque.
2. **Contexte sécurisé.** `crypto.subtle` n'existe qu'en HTTPS ou en local. Les tests ouvrent la page en `file://` : vérifier que Chromium l'accepte, sinon servir la page en `http://localhost` dans les tests.
3. **Taille maximale.** 256 Kio proposés ; à confirmer avec le middleware (étape 4), même valeur des deux côtés.
4. **Textes visibles.** Consentement, pied de page et messages d'erreur : à relire avant la fusion ; la mention RGPD n'est complète qu'avec l'identité du responsable du traitement, qui relève de l'activité et se renseigne au moment de la mise en service.
5. **Adresse de l'endpoint.** Reste vide jusqu'au domaine et au middleware ; la renseigner est un commit de configuration de l'étape 6.

Sources : [Web Crypto API (MDN)](https://developer.mozilla.org/docs/Web/API/Web_Crypto_API), [SubtleCrypto.deriveKey (MDN)](https://developer.mozilla.org/docs/Web/API/SubtleCrypto/deriveKey), [Contextes sécurisés (MDN)](https://developer.mozilla.org/docs/Web/Security/Secure_Contexts), [RFC 7638, empreinte JWK](https://www.rfc-editor.org/rfc/rfc7638).
