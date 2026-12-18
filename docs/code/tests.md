# Tests

Les tests ouvrent la vraie page dans un Chromium sans écran (Playwright) et n'utilisent que des valeurs fictives.

## Lancer

```bash
npm ci
```

```bash
npx playwright install chromium
```

```bash
npm test
```

## Fichiers

| Fichier | Ce qu'il vérifie |
|---------|------------------|
| `tests/cadrage.test.mjs` | Dossier JSON (réouverture dans les deux modes, fichier refusé, clés inconnues), export Markdown multi-ligne, nom de fichier, migration des anciennes saisies, en-tête et barres d'outils, contact incomplet, affichage téléphone, contrastes |
| `tests/accessibilite.test.mjs` | Version client : règles WCAG 2.2 A et AA vérifiées par axe-core, plus des contrôles ciblés (noms des champs, focus visible et jamais sous l'en-tête, champs à 16 px). Audit : [../audits/](../audits/2026-12-09-accessibilite-confidentialite-version-client.md) |
| `tests/scellement.test.mjs` | Chiffrement du dossier dans la page, déchiffré indépendamment dans Node |
| `tests/envoi.test.mjs` | Bouton « Envoyer mon dossier » face à un faux middleware (requêtes interceptées, rien ne sort de la machine) |
| `tests/mentions.test.mjs` | Notice sur les données et mentions légales (ancre `#mentions-legales`, hors export Markdown et impression, axe sans violation notices ouvertes), CSP accordée à `SUBMIT.endpoint`, contrôle de publication |
| `tests/sealed.mjs`, `tests/fixtures/sealed-v1.json` | Outil de déchiffrement des tests et exemple figé, scellé avec une clé de test |

## Avant de publier sur `main`

```bash
npm run check:publication
```

Hors `npm test` : `scripts/check-publication.mjs` refuse la publication tant qu'un champ de `LEGAL` ou de `HOST` est vide, ou que le `connect-src` de la CSP ne correspond pas à `SUBMIT.endpoint`. Plan : [../plans/plan-mention-donnees-mentions-legales.md](../plans/plan-mention-donnees-mentions-legales.md).
