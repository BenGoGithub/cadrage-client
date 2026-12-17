# Plan de code — page « Charte graphique » à remplir

Estimé : à définir · Réel : — · Liste : project-operating-system · Mis à jour : 2026-12-17 · Statut : fait, fusionné le 2026-12-14 (#32, 9809a1a)

## TL;DR

Transformer la trame `docs/modeles/trame-charte-graphique.md` en page HTML autonome à remplir, sur le modèle de `cadrage-client.html` : mêmes principes (HTML/CSS/JS vanilla inline, zéro dépendance, zéro backend), sauvegarde automatique dans le navigateur, dossier JSON à enregistrer et rouvrir, export Markdown, impression propre. Valeur ajoutée propre à la charte : aperçu des couleurs, conversion HEX → RGB et calcul automatique des contrastes WCAG.

## Sommaire

1. Périmètre
2. Parcours dans la page
3. Fonctions propres à la charte
4. Données et formats
5. Découpage du code
6. Tests
7. Commits prévus
8. Points ouverts

## 1. Périmètre

| Dans ce plan | Hors de ce plan |
|---|---|
| Nouvelle page `charte-graphique.html` (autonome, toute sa logique dedans) | Version client (`?mode=client`) : plus tard si le besoin se confirme |
| Lien depuis `index.html` (un lien, aucune logique) | Envoi chiffré du dossier |
| `tests/charte.test.mjs` | Génération de fichiers graphiques (logo, nuancier ASE) |
| `README.md` : une section | Conversion CMJN (dépend du profil de l'imprimeur, reste saisie à la main) |
| `CLAUDE.md` : ligne « Structure » et exception à la règle « cadrage-client.html seul » (avant/après soumis à accord séparé) | |

La trame Markdown reste la spec de référence de la page, comme `cadrage-projet-client.md` pour le cadrage.

## 2. Parcours dans la page

En-tête repliable (titre, dernière sauvegarde, boutons), puis les 8 sections de la trame et le contrôle avant validation.

- Chaque champ : libellé, consigne visible, exemple en texte d'aide avec bouton « Reprendre l'exemple », sélecteur de statut (À recueillir, Proposé, Validé).
- Tables à lignes ajoutables : palette, échelle typographique, composants, livrables, journal des versions.
- Boutons : Enregistrer le dossier (JSON), Ouvrir un dossier, Exporter en Markdown, Imprimer, Effacer (avec confirmation).
- Compteur en tête : champs remplis, à recueillir, proposés, validés.

## 3. Fonctions propres à la charte

- **Couleurs** : champ HEX avec sélecteur natif `<input type="color">` ; RGB calculé et affiché ; pastille d'aperçu.
- **Contrastes** : pour chaque paire déclarée (texte ou élément / fond, choisis dans la palette), ratio calculé selon la formule WCAG 2.x, avec verdict AA texte courant (4,5:1) et AA grand texte / UI (3:1), et un aperçu du texte sur le fond.
- **Contrôle avant validation** : coché automatiquement quand c'est vérifiable (aucun champ vide, toutes les paires en AA), à la main pour le reste.

## 4. Données et formats

- Sauvegarde automatique `localStorage` (clé propre à la page, même mécanique que le cadrage : debounce, écriture à la fermeture).
- Dossier JSON versionné (`format: "charte-graphique"`, `version: 1`), validé à l'ouverture ; schéma court ajouté à la fin du plan au moment du code.
- Export Markdown qui reproduit la structure de la trame, prêt à copier dans le dossier local du client.
- Rien ne quitte le navigateur. Le nom de fichier proposé utilise le code client, jamais un nom.

## 5. Découpage du code

Une seule page, fonctions courtes par responsabilité : lecture/écriture de l'état, rendu des tables, calculs couleur (`hexToRgb`, `relativeLuminance`, `contrastRatio`), export Markdown, dossier JSON. Pas de factorisation commune avec `cadrage-client.html` (règle « CSS et JS inline dans chaque page ») : duplication assumée des petites fonctions utilitaires.

## 6. Tests

`tests/charte.test.mjs` (node:test + Playwright + axe-core, déjà en dépendance de développement) :

- calculs : `#1A1A1A` sur `#FFFFFF` ≈ 17,4:1 ; `#777777` sur blanc < 4,5:1 ; HEX court et invalide ;
- sauvegarde puis rechargement ; dossier JSON enregistré puis rouvert à l'identique ; JSON d'un autre format refusé ;
- export Markdown : titres des 8 sections présents ;
- accessibilité : axe WCAG 2.2 A/AA sans violation, à 390 et 320 px.

Données de test fictives uniquement.

## 7. Commits prévus

1. `feat: ajouter la page de charte graphique à remplir` (page + tests)
2. `docs: présenter la page de charte graphique dans le README`
3. `docs: citer la page de charte graphique dans le CLAUDE.md` (après accord sur l'avant/après)

## 8. Points ouverts

- Version client à prévoir plus tard ou non (recommandation : non pour la v1, la charte se remplit avec le client en séance).
