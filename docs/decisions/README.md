# Décisions — cadrage-client

Une entrée par décision significative : difficile à défaire, qui touche d'autres personnes ou qui sera probablement remise en question. Les décisions de routage des tâches restent dans le dépôt Productivity.

## Index

| ID | Titre | Statut | Date |
|----|-------|--------|------|
| [ADR-001](ADR-001-registre-des-decisions.md) | Les décisions de l'outil sont consignées dans docs/decisions/ | acceptée | 2026-12-07 |
| [ADR-002](ADR-002-publication-de-l-outil.md) | Publication sur un sous-domaine o2switch depuis main, puis dépôt privé | acceptée | 2026-12-07 |
| [ADR-003](ADR-003-conservation-des-donnees-client.md) | Conservation locale des données client, 3 ans après le dernier contact | acceptée | 2026-12-08 |
| [ADR-004](ADR-004-envoi-du-dossier-client.md) | Envoi du dossier client scellé, fichier JSON en repli | acceptée | 2026-12-09 |
| [ADR-005](ADR-005-perimetre-cli-01-cadr-agent.md) | CLI-01 suivi hors du dépôt ; CADR-AGENT en v3 de l'outil | acceptée | 2026-12-10 |

## Modèle d'entrée

Un brouillon s'appelle `ADR-0XX-titre-court.md`. Il prend son numéro (ADR-001, ADR-002…) à la finalisation, dans l'ordre de finalisation ; aucun numéro n'est réservé. Copier ce bloc :

```markdown
# ADR-nnn : [titre en une ligne]

- **Date :** AAAA-MM-JJ
- **Statut :** proposée / acceptée / remplacée par ADR-nnn
- **Origine :** (facultatif) d'où vient la question, ex. plan global D3
- **Contexte :** quelle situation impose un choix
- **Options envisagées :** option A, option B
- **Décision :** ce qui est retenu
- **Raison :** preuve ou source, sinon « inconnu »
- **Ce qu'on abandonne :** le coût du choix
- **À revoir si :** le signal qui rouvre la question
```
