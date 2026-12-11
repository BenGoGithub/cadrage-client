# Diagrammes interactifs

Pages HTML autonomes, lisibles hors ligne, produites par [Archify](https://github.com/tt-a1i/archify) (Apache-2.0) à partir d'une description JSON versionnée à côté. GitHub n'affiche pas le HTML : ouvrir le fichier dans un navigateur, ou par GitHub Pages une fois publié sur `main`.

| Diagramme | Source | Repère du code |
|-----------|--------|----------------|
| [Architecture de l'outil](architecture-outil.html) | [architecture-outil.archify.json](architecture-outil.archify.json) | `actualisation` @ `0767781` |

Chaque composant renvoie aux lignes du code qui le justifient, au commit indiqué. Le schéma Mermaid du `README.md` reste la vue de référence lisible sur GitHub ; ces pages en sont la version détaillée.

## Règles

- Aucune donnée client ni note privée : uniquement le code et les documents publics du dépôt.
- Archify n'est pas installé comme skill : il sert depuis un clone figé sur le tag `v3.3.5` (commit `9045d28`), hors du dépôt, sans écriture dans les pull requests.
- Rendu, depuis la racine du dépôt (le clone figé est dans `$ARCHIFY`) :

```bash
ARCHIFY_UPDATE_CHECK_DISABLED=1 ARCHIFY_UPDATE_NOTICE_DISABLED=1 node "$ARCHIFY/archify/bin/archify.mjs" finalize architecture docs/diagrammes/architecture-outil.archify.json docs/diagrammes/architecture-outil.html --repo-root . --quality showcase --json
```

- Les fichiers de contrôle produits à côté (`*.finalize.json`, `*.browser-check.json`) ne se commitent pas.
- Quand le code bouge, mettre à jour `meta.repository.revision` et les lignes citées, puis refaire le rendu.
- L'interface du lecteur est en français à 94 % : les libellés de l'analyse de code restent en anglais.
