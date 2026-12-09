# ADR-003 : Les cadrages et le moyen de contact d'un client sont conservés en local 3 ans après le dernier contact

- **Date :** 2026-12-08
- **Statut :** acceptée
- **Origine :** plan global, D6
- **Contexte :** l'outil recueille un moyen de contact et des réponses du client ; le champ contact et le dossier JSON demandaient une durée de conservation annoncée.
- **Options envisagées :** durée à la fin du projet ; 3 ans après le dernier contact ; pas de durée annoncée.
- **Décision :** cadrages (fichiers JSON et exports) et moyen de contact conservés en local, hors dépôt, 3 ans après le dernier contact, puis supprimés. Rien n'est conservé en clair hors du poste ; le seul séjour hors du poste est celui du fichier scellé de l'envoi direct, borné par l'ADR-004. Durée annoncée au client sous le champ « moyen de contact ».
- **Raison :** repère du référentiel CNIL « gestion des activités commerciales » §7 (prospects : 3 ans après la collecte ou le dernier contact) et RGPD art. 13.2.a. Repère, pas un avis juridique. Tranchée le 2026-12-08 (34f4e46).
- **Ce qu'on abandonne :** une durée plus courte, plus protectrice ; la suppression demande un geste à date.
- **À revoir si :** un client signe un contrat (la base légale change), ou un avis juridique fixe une autre durée.
