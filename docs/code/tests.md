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
| `tests/sealed.mjs`, `tests/fixtures/sealed-v1.json` | Outil de déchiffrement des tests et exemple figé, scellé avec une clé de test |
