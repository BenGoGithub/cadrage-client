# Plan — correctifs d'accessibilité de la version client

Estimé : lot 1, 1 séance ; lot 2, ½ séance · Réel : — · Liste : project-operating-system · Mis à jour : 2026-12-10 · Statut : plan proposé, aucun code avant accord

## TL;DR

Suite de l'audit `docs/audits/2026-12-09-accessibilite-confidentialite-version-client.md`. Périmètre retenu après confrontation (option D) : **lot 1, avant le premier envoi réel** : les 4 défauts graves d'accessibilité (A1 à A4), le dernier contraste insuffisant (A5) et les défauts moyens qui gênent sur téléphone (A6 à A9), avec des tests axe ajoutés à `npm test` dès ce lot. **Lot 2, livraison courte ensuite** : les défauts mineurs (A10, A11, A12, A14).

Tout se fait dans `cadrage-client.html` et `tests/`. Aucun changement du dossier JSON, de l'export ni de l'envoi chiffré.

Formule à employer partout (README, vitrine, soutenance) : « audit axe et parcours clavier passés ». Jamais « conforme WCAG » ni « conforme RGAA » : axe ne couvre qu'une partie des critères, et aucun lecteur d'écran réel n'a été essayé.

## Sommaire

1. État au 2026-12-10
2. Prérequis : un test en échec sur `actualisation`
3. Lot 1 — avant le premier envoi réel
4. Lot 2 — livraison courte
5. Tests
6. Non-régressions
7. Étapes et commits
8. Hors périmètre

## 1. État au 2026-12-10

Mesures refaites sur `actualisation` = 61d8ca3 (après l'en-tête repliable #19 et le bouton d'envoi #21), version client, Chromium (Playwright 1.63), axe-core 4.14, profil iPhone 13 (390 × 664) et 320 × 640, une ligne de besoin ajoutée au §5.

| # | Constat de l'audit | Aujourd'hui |
|---|--------------------|-------------|
| A1 | 24 cases du §7 sans nom | Inchangé : axe `label`, 24 éléments |
| A2 | 5 listes sans nom | Inchangé : axe `select-name`, 5 éléments |
| A3 | Focus des cases invisible | Inchangé : `outline: none`, ombre à 10 % d'opacité |
| A4 | En-tête collant trop haut, focus masqué | **En partie corrigé par #19** : replié, l'en-tête mesure 74 px. Mais il est déplié au chargement : 255 px sur 664 (38 %), 293 px sur 640 à 320 px de large (46 %). En remontant de 25 champs au clavier, 12 sont cachés dessous (17 à 320 px). |
| A5 | 6 contrastes insuffisants | **5 corrigés par #19** (boutons et textes de l'en-tête). Reste « Important » de la légende, `#d97706` sur blanc (3,2:1). |
| A6 | Montants nommés par leur exemple | Inchangé : les 4 montants n'ont ni `label` ni `aria-label` |
| A7 | Bouton « × » | Inchangé |
| A8 | Pas d'`autocomplete` | Inchangé (seul le piège à robots porte `autocomplete="off"`) |
| A9 | Champs de 12,8 à 14 px | Inchangé |
| A10 | En-tête de colonne vide (§5) | Inchangé |
| A11 | 21 « Reprendre l'exemple » identiques | Inchangé |
| A12 | Sauvegarde non annoncée | Inchangé (`last_saved` sans `aria-live`) |
| A13 | « Télécharger » invisible sur le bandeau | **Corrigé par #19** (`btn-header-primary`) |
| A14 | Boutons de 22 px | Inchangé |

## 2. Prérequis : un test en échec sur `actualisation`

⚠️ Sur 61d8ca3, `npm test` donne 56 réussis sur 57. Le test « client toolbar: short labels, main action first, reset last » échoue : la version client affiche de nouveau « 💾 Enregistrer mon dossier » et « 📂 Ouvrir un dossier » au lieu de « 💾 Enregistrer » et « 📂 Reprendre un dossier ». Les libellés de #19 ont été perdus quand #19 et #21, en conflit sur `cadrage-client.html`, ont été fusionnés l'un après l'autre. `main` (022b994) n'est pas touché.

Ce retour en arrière se corrige avant le lot 1, dans un commit `fix:` à part, avec la place du bouton « 📨 Envoyer mon dossier » dans l'ordre attendu par le test (proposé : juste après « Enregistrer », action principale du client). `actualisation` ne se publie pas sur `main` tant que ce test échoue.

## 3. Lot 1 — avant le premier envoi réel

| # | Correctif | Où |
|---|-----------|----|
| A1 | `aria-label` sur chaque case du §7 : « <tâche> : <colonne> », par exemple « Mettre à jour le contenu (textes, photos, tarifs) : Vous ». Libellés tirés de `AFTER_TASKS` et de `afterColumns` (table `MODES`), donc justes dans les deux modes. | `buildAfterTable()` |
| A2 | `aria-label` sur les 5 listes : « Type du besoin », « Importance du besoin » (complétés par le texte du besoin quand il existe), « Budget de mise en place : HT ou TTC », « Budget récurrent : période », « Budget récurrent : HT ou TTC ». | `appendMoscowRow()`, HTML du §6 |
| A3 | Supprimer `outline: none` ; contour `:focus-visible` de 2 px en `var(--accent-dark)` avec un décalage de 2 px, sur tous les champs, cases et boutons. La bordure bleue au focus des champs texte reste. | CSS |
| A4 | Garder l'en-tête repliable de #19 et empêcher le focus de passer dessous : `scroll-padding-top` sur `html`, égal à la hauteur réelle de l'en-tête plus une marge, mis à jour par un `ResizeObserver` sur l'en-tête (déplié, replié, rotation de l'écran). Une seule règle, valable dans les deux états. Le choix « déplié au chargement » de #19 ne change pas. | CSS + quelques lignes de script |
| A5 | Variable `--c-should` de `#d97706` à `#b45309` (couleur déjà utilisée par `.field-warning`, contraste 5:1 sur blanc). Elle colore aussi le texte d'une liste réglée sur « Important », que le balayage sur page vide ne voyait pas : une seule valeur corrige les deux. | CSS |
| A6 | Budget dans un `fieldset` dont la `legend` est la question « Quel budget envisagez-vous ? » (aujourd'hui un `label` sans champ) ; `aria-label` sur les 4 montants : « Mise en place, minimum », « Mise en place, maximum », « Récurrent, minimum », « Récurrent, maximum ». `aria-label` sur le texte du besoin (« Besoin ») et sur la précision d'une réponse inconnue (« Précision sur : <question> »). Les exemples restent en `placeholder`. | HTML du §6, `appendMoscowRow()`, `decorateQuestion()` |
| A7 | Bouton de suppression : `aria-label` « Supprimer le besoin : <texte> » (« Supprimer ce besoin » si vide), mis à jour à la saisie. Le « × » reste visible. | `makeDeleteBtn()` |
| A8 | `autocomplete="organization"` sur le nom ou la structure, `autocomplete="name"` sur l'interlocuteur ; `email` ou `tel` sur la valeur du contact selon le type choisi. | HTML du §1, script du contact |
| A9 | `font-size: 16px` sur `input`, `textarea` et `select` sous 640 px de large. | CSS |

## 4. Lot 2 — livraison courte

| # | Correctif |
|---|-----------|
| A10 | En-tête de la colonne des boutons de suppression : texte masqué visuellement « Supprimer » (classe utilitaire `.sr-only`). |
| A11 | `aria-label` « Reprendre l'exemple : <question> » sur les 21 boutons. |
| A12 | `aria-live="polite"` sur `last_saved`, avec une annonce limitée à une fois par minute pour ne pas couvrir la dictée. |
| A14 | Boutons « Reprendre l'exemple » à 24 px de haut au moins (WCAG 2.5.8), 44 px sous 640 px si la mise en page le supporte. |

## 5. Tests

Écrits avant les correctifs (ils échouent d'abord), dans un nouveau fichier `tests/accessibilite.test.mjs`, lancés par `npm test`.

- **Dépendance** : `axe-core` en `devDependencies` (version exacte, comme `playwright`), injecté dans la page par `page.addScriptTag`. La page reste sans dépendance ; aucun paquet d'intégration supplémentaire.
- **Balayage axe** : règles `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa` ; zéro violation en version client, page vide puis avec une ligne de besoin, à 390 × 664 et à 320 × 640, en-tête déplié puis replié. Les mineurs du lot 2 relevés par axe (`empty-table-header`, règle de bonne pratique) entrent dans le balayage au lot 2.
- **Assertions ciblées** (ce qu'axe ne vérifie pas) :
  - le nom de chaque case du §7 contient sa tâche et sa colonne ;
  - le nom de chaque liste du §5 et du §6 ;
  - focus visible : après une tabulation clavier sur une case, contour d'au moins 2 px ;
  - focus non masqué : en remontant de 25 champs au clavier, en-tête déplié, aucun champ entièrement sous l'en-tête (0 sur 25, contre 12 aujourd'hui) ;
  - champs à 16 px au moins sous 640 px ;
  - nom du bouton de suppression lié au texte du besoin ;
  - `autocomplete` des champs du §1 et du contact.
- **Outil interne** : il partage le code et profite des correctifs ; un seul balayage axe informatif, sans assertion bloquante (hors périmètre de l'audit).

## 6. Non-régressions

Une livraison n'est proposée que si tous les tests existants passent, en particulier :

- **Sauvegarde** automatique dans le navigateur et heure de « Dernière sauvegarde » ;
- **Restauration** à la réouverture, et ouverture d'un dossier JSON (`tests/cadrage.test.mjs`) ;
- **Téléchargement** de la version lisible et du dossier, contenu inchangé (les noms accessibles n'entrent ni dans l'export ni dans le JSON) ;
- **Tableaux** : ajout et suppression d'un besoin, cases du §7, compteur MoSCoW ;
- **Envoi chiffré** : bouton caché tant que `SUBMIT` est vide, et tous les tests de `tests/envoi.test.mjs` ;
- **En-tête** : repli, dépli, libellés et contrastes de #19.

Contrôle manuel avant la PR : parcours clavier complet à 390 px de large, en-tête déplié puis replié. Restent non vérifiés, et à dire comme tels : VoiceOver, TalkBack, NVDA, vrai iPhone.

## 7. Étapes et commits

Branche `claude/a11y-lot1`, créée depuis `actualisation` à jour, PR vers `actualisation`, fusion par relecture. Le lot 2 suit sur `claude/a11y-lot2` après la fusion du lot 1.

1. `fix: rétablir les libellés de la barre de la version client` (prérequis, §2)
2. `chore: ajouter axe-core aux dépendances de test`
3. `test: vérifier l'accessibilité de la version client avec axe` (tests du lot 1, en échec)
4. `fix: nommer les cases, listes et montants de la version client` (A1, A2, A6, A7)
5. `fix: rendre le focus visible et jamais masqué par l'en-tête` (A3, A4)
6. `fix: adapter contraste, autocomplétion et taille des champs sur téléphone` (A5, A8, A9)
7. `docs: signaler l'audit axe et le parcours clavier dans le README` (formule du TL;DR, commit à part)

## 8. Hors périmètre

- Information sur les données (C1, C2, C4) et mentions légales (C3) : elles dépendent de l'identité du responsable, décidée hors de ce dépôt. Elles feront l'objet d'un plan à part.
- Politique de sécurité du contenu (C5).
- Essais avec de vrais lecteurs d'écran et appareils, et retours du premier client : après le lot 2.
