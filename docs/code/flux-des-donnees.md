# Flux des données

Les réponses ne quittent le navigateur que par un geste de l'utilisateur : téléchargement d'un fichier ou, en version client, « Envoyer mon dossier ».

```mermaid
flowchart LR
    F["Formulaire"] -->|"saisie, 300 ms"| L["localStorage<br/>clé propre au mode"]
    L -->|"rechargement"| F
    F -->|"Sauvegarder le dossier"| J["Dossier JSON<br/>format v1"]
    J -->|"Ouvrir un dossier"| F
    F -->|"Export"| MD["Markdown<br/>client ou complet"]
    F -->|"Envoyer mon dossier<br/>(version client)"| S["Dossier scellé<br/>chiffré dans le navigateur"]
    S -->|"POST"| MW["Middleware<br/>ne peut pas le lire"]
```

## Étapes

1. **Autosave** : chaque saisie appelle `scheduleSave()` ; 300 ms plus tard, `persistState()` écrit `collectData()` dans `localStorage`, sous la clé du mode (`M.storageKey`). `flushSave()` force l'écriture quand l'onglet est masqué ou fermé.
2. **Reprise** : au chargement, `restoreState()` relit la clé, `migrate()` reprend les saisies antérieures à la version 2, `applyData()` remplit le formulaire.
3. **Dossier JSON** : `buildCaseFile()` met `collectData()` dans une enveloppe versionnée (`format`, `schemaVersion`, `mode`, `exportedAt`, `data`). `openCaseFile()` refuse un fichier d'un autre format ou d'une version inconnue, et des valeurs hors liste. Format : [../schema-cadrage-v1.md](../schema-cadrage-v1.md).
4. **Exports Markdown** : `buildMarkdown(false)` pour le client, `buildMarkdown(true)` ajoute les notes de décision internes.
5. **Envoi scellé** : `sealCaseFile()` chiffre le dossier avec la clé publique du prestataire (ECDH P-256, HKDF-SHA256, AES-256-GCM), `sendSealed()` l'envoie avec un jeton à durée courte. En cas d'échec, la page propose d'enregistrer le fichier. Décision : [ADR-004](../decisions/ADR-004-envoi-du-dossier-client.md) ; contrat : [plan d'envoi](../plans/plan-envoi-cadrage-submit.md).

## Garde-fous

- Un dossier rempli ou un export contient des données client : il ne se commite jamais. `.gitignore` exclut `cadrage-*.json` et `cadrage-*.md`, et le contrôle avant commit (`.pre-commit-config.yaml`) les refuse.
- Conservation : en local, 3 ans après le dernier contact ([ADR-003](../decisions/ADR-003-conservation-des-donnees-client.md)).
