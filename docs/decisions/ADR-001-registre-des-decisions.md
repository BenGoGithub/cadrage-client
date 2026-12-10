# ADR-001 : Les décisions de l'outil sont consignées dans docs/decisions/ de ce dépôt

- **Date :** 2026-12-07
- **Statut :** acceptée
- **Origine :** plan global, D5
- **Contexte :** les décisions de l'outil pouvaient vivre dans ce dépôt ou dans Productivity, qui porte les ADR transverses.
- **Options envisagées :** docs/decisions/ dans cadrage-client ; ADR dans Productivity.
- **Décision :** docs/decisions/ dans cadrage-client, une entrée ADR par décision significative. Productivity garde le routage des tâches et les décisions transverses.
- **Raison :** les décisions vivent avec le code qu'elles gouvernent. Dossier créé par d2bbac1.
- **Ce qu'on abandonne :** une vue unique de toutes les décisions dans Productivity ; une décision à cheval sur les deux dépôts se lit à deux endroits (ex. ADR-004 et l'ADR-010 de Productivity).
- **À revoir si :** le dépôt passe en privé et n'est plus lisible là où les décisions doivent l'être, ou les décisions de l'outil deviennent transverses.
