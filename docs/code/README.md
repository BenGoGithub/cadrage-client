# Documentation du code

Notes sur le fonctionnement de `cadrage-client.html`, pour relire ou faire évoluer l'outil sans tout relire. Le fichier `README.md` à la racine reste la description d'usage ; ces notes ne le recopient pas.

| Note | Contenu |
|------|---------|
| [Carte de la page](carte-de-la-page.md) | Les blocs du fichier, dans l'ordre, et la fonction d'entrée de chacun |
| [Flux des données](flux-des-donnees.md) | Où vont les réponses : navigateur, dossier JSON, exports, envoi scellé |
| [Tests](tests.md) | Ce que couvre chaque fichier de `tests/` et comment les lancer |

Les décisions sont dans [../decisions/](../decisions/README.md), les plans dans [../plans/](../plans/plan-global-cadrage-client.md), le format du dossier dans [../schema-cadrage-v1.md](../schema-cadrage-v1.md).

## Lire ces notes dans Obsidian

Le dossier `docs/` s'ouvre comme coffre Obsidian (« Ouvrir un dossier comme coffre »). Deux réglages gardent les notes lisibles sur GitHub :

- Fichiers et liens → « Utiliser les [[Wikilinks]] » : désactivé.
- Fichiers et liens → « Format des nouveaux liens » : « Chemin relatif au fichier ».

Le dossier `.obsidian/` (réglages locaux) n'est pas versionné.

## Règles d'écriture

- Le dépôt est public : aucune donnée client, aucune note privée, même en exemple. Les valeurs d'exemple sont fictives.
- Une note ne commence jamais par `cadrage-` : le contrôle avant commit refuse ces noms, réservés aux exports.
- Les repères renvoient aux noms de fonctions et de constantes, pas aux numéros de ligne, qui bougent à chaque modification.
- Un fait, un endroit : renvoyer à la note ou au document qui le porte plutôt que le recopier.
