# Outil de cadrage projet client

Formulaire web interactif pour cadrer un projet client avant développement.
Zéro dépendance — chaque page est un fichier HTML autonome à ouvrir ou héberger.

**En ligne** (à venir) : outil interne `https://cadrage.<domaine>.fr/` · version client `https://cadrage.<domaine>.fr/client.html`

---

## Stack

HTML / CSS / JS vanilla · CSS et JS inline · Zéro backend · Zéro CDN · Tests : Node.js (`node:test`) + Playwright + axe-core, en dépendance de développement seulement

## Fonctionnalités

- **9 sections** du canevas version 2 : recueil du besoin (1–4) + cadrage du périmètre (5–9)
- **Réponses à confirmer** : chaque question peut être cochée « à confirmer » (client : « Je ne sais pas encore »), avec une précision ; elle rejoint la liste des inconnues
- **Reprendre l'exemple** : copie l'exemple d'un champ dans la réponse, à modifier ensuite
- **MoSCoW** : besoin, type (fonctionnalité ou service), priorité sans valeur par défaut, pourquoi, source, précision ; compteur par priorité ; les services sont exportés avec la section 7
- **Après la mise en ligne** : qui fait quoi (client, prestataire, tiers, à confirmer)
- **Jalons** : table préremplie avec les 5 étapes standard, éditables
- **Notes de décision** : date, décision, raison, source, à revoir si
- **Autosave** : sauvegarde silencieuse dans `localStorage` (debounce 300 ms, écriture forcée à la fermeture de l'onglet), heure de dernière sauvegarde affichée ; les saisies faites avant la version 2 sont reprises
- **Dossier JSON** : « Sauvegarder le dossier » (client : « Enregistrer ») enregistre tout le cadrage dans un fichier versionné ; « Ouvrir un dossier » (client : « Reprendre un dossier ») le recharge, dans les deux modes (format : `docs/schema-cadrage-v1.md`). Le client envoie son dossier, l'outil interne l'ouvre sans ressaisie
- **Envoi chiffré** (version client, pas encore en service) : « Envoyer mon dossier » chiffre le dossier dans le navigateur avec la clé publique du prestataire, puis l'envoie ; le serveur ne garde qu'un fichier qu'il ne peut pas lire. Le bouton reste caché tant que l'adresse d'envoi et la clé ne sont pas renseignées dans `SUBMIT` (`cadrage-client.html`) ; en cas d'échec, la page propose d'enregistrer le fichier (contrat : `docs/plans/plan-envoi-cadrage-submit.md`)
- **Moyen de contact** : un seul, au choix du client, avec la mention de durée de conservation ; un type sans valeur (ou l'inverse) est signalé sous le champ, sans bloquer l'enregistrement
- **En-tête repliable** : déplié au chargement, il se réduit à une ligne (titre, dernière sauvegarde) pour laisser la place au formulaire sur téléphone
- **Export client** : Markdown des sections 1–9 et de la liste des inconnues
- **Export complet** : export client + notes de décision internes
- **Version client** : formulaire allégé à envoyer au client, avec conseil de dictée vocale
- **Impression / PDF** : `Ctrl+P` → rendu propre, boutons masqués
- **Accessibilité** (version client) : audit axe et parcours clavier passés, sur téléphone et à 320 px de large (règles WCAG 2.2 A et AA vérifiées par axe-core, plus des contrôles ciblés : noms des champs, focus visible et jamais caché sous l'en-tête, champs à 16 px). Ce n'est pas une déclaration de conformité : axe ne couvre qu'une partie des critères, et la page n'a pas été essayée avec un lecteur d'écran réel (audit : `docs/audits/2026-12-09-accessibilite-confidentialite-version-client.md`)

## Charte graphique

`charte-graphique.html` : page autonome pour remplir la charte graphique d'un client, sur la trame `docs/modeles/trame-charte-graphique.md` (8 sections). Même fonctionnement que le cadrage : sauvegarde automatique dans le navigateur, dossier JSON à enregistrer et rouvrir (« Enregistrer le dossier », « Ouvrir un dossier »), export Markdown, impression.

- Chaque champ : consigne, exemple neutre (« Reprendre l'exemple »), statut (À recueillir, Proposé, Validé) ; compteur en tête de page
- Palette : sélecteur de couleur, RGB calculé depuis l'HEX ; CMJN saisi à la main (il dépend du profil de l'imprimeur)
- Contrastes : ratio WCAG calculé pour chaque paire couleur / fond, verdict AA selon le type (texte courant 4,5:1, grand texte ou élément d'interface 3:1), aperçu
- Contrôle avant validation : trois points vérifiés automatiquement (champs remplis, exemples remplacés, contrastes), les autres à cocher
- Nom de fichier construit avec le code client et la version, jamais avec un nom

## Comment ça marche

```mermaid
flowchart TD
    T["Modèle<br/>(ce dépôt)"] -->|"Nouveau client"| W["Espace privé<br/>un par client"]
    W --> STAGES

    subgraph STAGES["Cadrage en deux temps. L'outil structure, je décide, le client valide."]
        direction TB
        P1["Partie 1 : Recueil du besoin<br/>1. Contexte client<br/>2. Situation actuelle<br/>3. Problèmes et objectifs<br/>4. Utilisateurs et parcours"]
        P2["Partie 2 : Cadrage du périmètre<br/>5. Périmètre MoSCoW<br/>6. Contraintes et non-fonctionnel<br/>7. Après la mise en ligne<br/>8. Livrables et jalons"]
        V["9. Validation client<br/>signature ou mail de confirmation"]
        E["Export<br/>Markdown client, Markdown complet, PDF, dossier JSON"]
        P1 --> P2 --> V --> E
    end

    STAGES -.- D["En continu : notes de décision<br/>et liste des inconnues"]
    STAGES -.- G["Garde-fous<br/>aucune donnée client dans le dépôt,<br/>rien d'inventé"]
    V -->|"Hors périmètre"| A["Avenant ou phase ultérieure"]
```

## Usage

### Par double-clic

Ouvrir `index.html` et choisir l'outil interne ou la version client (`cadrage-client.html?mode=client`, à envoyer au client).
Les données sont persistées localement entre les sessions.

### Tests

Tests de bout en bout de la page dans Chromium sans interface : aller-retour du dossier JSON (interne et client), fichiers refusés, export Markdown, nom de fichier, reprise des anciennes sauvegardes, scellement du dossier (rouvert en Node avec une clé de test) envoi contre un faux serveur (aucune requête ne sort du poste) et accessibilité de la version client (axe-core et contrôles ciblés). Données fictives uniquement. Prérequis : Node.js 20 ou plus.

```bash
npm install
```

```bash
npx playwright install chromium
```

```bash
npm test
```

Avant de publier `actualisation` sur `main` :

```bash
npm run check:publication
```

Il échoue tant que l'identité de l'éditeur (`LEGAL`) ou les coordonnées de l'hébergeur (`HOST`) de `cadrage-client.html` ont un champ vide, ou si la CSP ne correspond pas à l'adresse d'envoi.

### Hébergement

La branche `main` sera déployée sur `cadrage.<domaine>.fr` (hébergement mutualisé, cPanel, Git Version Control) : `index.html` est servi à la racine.
Le travail en cours se fait sur `actualisation` et n'est publié qu'après fusion vers `main`.
Aucune configuration serveur requise : les pages sont statiques.

## Fichiers

| Fichier | Rôle |
|---------|------|
| `cadrage-client.html` | Page unique à deux modes (HTML + CSS + JS inline) : outil interne complet par défaut, version client avec `?mode=client` |
| `index.html` | Page d'accueil servie à la racine : un lien vers l'outil interne, un vers la version client |
| `client.html` | Redirection vers `cadrage-client.html?mode=client`, pour les liens déjà envoyés |
| `charte-graphique.html` | Charte graphique à remplir (page autonome, HTML + CSS + JS inline) |
| `docs/modeles/trame-charte-graphique.md` | Trame de charte graphique, spec de `charte-graphique.html` |
| `cadrage-projet-client.md` | Canevas source — spec des 9 sections (version 2) |
| `docs/schema-cadrage-v1.md` | Format du dossier JSON (version 1) |
| `scripts/check-publication.mjs` | Contrôle avant publication sur `main` (`npm run check:publication`) : identité de l'éditeur, hébergeur, CSP |
| `tests/` | Tests de bout en bout (`npm test`) ; `tests/fixtures/sealed-v1.json` : exemple figé d'enveloppe scellée, avec une clé de test qui ne protège rien |
| `.pre-commit-config.yaml` | Contrôle avant commit (prek) : aucun export de cadrage ni note du coffre privé |
| `package.json` | Script de test et dépendances de développement (Playwright, axe-core) ; rien n'est chargé par la page |
| `docs/plans/` | Plans d'évolution de l'outil |
| `docs/decisions/` | Décisions propres à l'outil |

## Réinitialiser entre deux clients

Bouton **↺ Réinitialiser** dans l'en-tête → vide le `localStorage` et repart de zéro.
Sauvegarder le dossier avant toute réinitialisation ; « Ouvrir un dossier » permet de reprendre un client plus tard.

## Données client

La page porte une notice « Vos données » (responsable, finalité, base légale, durée, droits, CNIL) et des mentions légales, générées depuis les constantes `LEGAL` et `HOST` ; une politique de sécurité du contenu (CSP) bloque toute requête vers un tiers. Les données saisies restent dans le navigateur ; une fois l'envoi en service, elles n'en sortent que chiffrées, à la demande du client. Aucun cadrage rempli, dossier JSON ni export ne doit être commité : ils sont conservés hors dépôt, en local, 3 ans après le dernier contact avec le client, puis supprimés.

Deux filets le rappellent : `.gitignore` exclut les exports (`cadrage-*.json`, `cadrage-*.md`, sauf le canevas ; `charte-graphique-*.json`, `charte-graphique-*.md`) et le contrôle avant commit refuse un export ajouté de force ou une note marquée `confidentialite: coffre-freelance`. Il s'installe une fois par clone : `uv tool install prek==0.5.7`, puis `prek install` (sans `core.hooksPath`, qui le désactiverait).

## Licence

Tous droits réservés, pas de licence open source.
