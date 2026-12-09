# Format du dossier de cadrage — version 1

Fichier produit par « Sauvegarder le dossier » (outil interne) ou « Enregistrer » (version client), relu par « Ouvrir un dossier » (version client : « Reprendre un dossier ») dans les deux modes. C'est aussi le contrat du futur envoi `POST /cadrage/submit` (décision D4 du plan global).

Un dossier rempli contient des données client : il ne se commite jamais. Il est conservé en local, 3 ans après le dernier contact (décision D6).

## Enveloppe

```json
{
  "format": "cadrage-client",
  "schemaVersion": 1,
  "mode": "internal",
  "exportedAt": "2026-12-08T10:00:00.000Z",
  "data": { }
}
```

| Clé | Type | Règle |
|-----|------|-------|
| `format` | texte | Toujours `cadrage-client`. Sinon le fichier est refusé. |
| `schemaVersion` | entier | `1`. Une version plus récente que celle de la page est refusée avec un message de mise à jour. |
| `mode` | texte | `internal` ou `client` : mode qui a produit le fichier. Information seulement. |
| `exportedAt` | date ISO 8601 | Heure de l'enregistrement. |
| `data` | objet | Les réponses, détaillées ci-dessous. |

## `data`

Même objet que la sauvegarde automatique du navigateur. Les identifiants sont ceux du canevas (`cadrage-projet-client.md`, colonne *id*).

| Clé | Type | Contenu |
|-----|------|---------|
| Champs simples (`client_name`, `contact_name`, `contact_type`, `contact_value`, `activity_sector`, sections 2 à 7, budget) | texte | Réponse brute, `""` si vide. `contact_type` : `E-mail`, `Téléphone`, `Autre` ou `""`. |
| `recueil_date`, `validated_date` | texte `AAAA-MM-JJ` | Interne seulement. |
| `validation_mode_signature`, `validation_mode_mail` | booléen | Interne seulement. |
| `states` | objet | Par identifiant de question : `{ "unknown": booléen, "note": texte }`. Absent = réponse normale. |
| `moscow` | liste | `{ feature, type, priority, why, source, detail }`. `type` : `Fonctionnalité` ou `Service` ; `priority` : `Must`, `Should`, `Could`, `Won't` ou `""` (à confirmer). |
| `after` | objet | Par tâche (`support`, `content`, `comms`, `updates`, `renewals`, `training`) : parties cochées parmi `client`, `provider`, `third`, `unknown` (valeur `true`). |
| `jalons` | liste | Interne seulement. `{ name, content, deadline, validated }`. |
| `decisions` | liste | Interne seulement. `{ date, decision, reason, source, review }`. |
| `unknowns` | objet | Interne seulement. Par identifiant de question ou `after:<tâche>` : `{ who, when }`. |

## Ouverture

- Le fichier remplace la saisie en cours, après confirmation si une saisie existe.
- Un fichier client ouvert dans l'outil interne garde les jalons par défaut ; les clés internes d'un fichier interne sont ignorées par la version client.
- Les anciennes sauvegardes (avant le canevas version 2) sont converties comme au chargement de la page.
- Un fichier illisible ou mal formé est refusé sans toucher à la saisie en cours : clé présente avec un autre type que celui du tableau, ou valeur hors de sa liste (`contact_type`, `type`, `priority`, `source` du MoSCoW, listes du budget). Une clé absente prend sa valeur vide ; une clé inconnue est ignorée.
- La saisie faite juste avant l'ouverture est sauvegardée d'abord : un refus ne la perd pas.

## Envoi

« Envoyer mon dossier » (version client) envoie ce même dossier, en JSON UTF-8, scellé dans une enveloppe `cadrage-client-sealed` : il n'est jamais transmis en clair. Enveloppe, scellement et réponses : `docs/plans/plan-envoi-cadrage-submit.md`, section 3. Exemple figé : `tests/fixtures/sealed-v1.json`.

## Évolution

Ajouter une clé facultative ne change pas la version. Renommer, retirer ou changer le sens d'une clé fait passer `schemaVersion` à 2, avec une conversion depuis la version 1 dans la page.
