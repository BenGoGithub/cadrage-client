# ADR-005 : CLI-01 est suivi hors de ce dépôt ; CADR-AGENT est une grande tâche v3 de l'outil

- **Date :** 2026-12-10
- **Statut :** acceptée
- **Origine :** plan global, D7
- **Contexte :** deux sujets touchaient l'outil sans être suivis dans Nextcloud : le premier cadrage client (CLI-01) et l'agent d'audit du besoin (CADR-AGENT).
- **Options envisagées :** CLI-01 suivi dans ce dépôt ou hors du dépôt ; CADR-AGENT projet séparé ou grande tâche de cadrage-client.
- **Décision :** CLI-01 est suivi hors de ce dépôt, à l'endroit fixé par l'activité freelance ; le dépôt ne garde que le retour d'expérience de GT5. CADR-AGENT est une grande tâche future de cadrage-client, en v3, branchée sur le format JSON.
- **Raison :** CLI-01 est un dossier client, pas une évolution de l'outil, et le dépôt est public (aucune donnée client n'y entre) ; l'endroit du suivi relève de l'activité, pas de l'outil. CADR-AGENT consomme le schéma JSON de l'outil (plan global §1, hors périmètre v2).
- **Ce qu'on abandonne :** ce dépôt ne dit pas où se suit un client ; CADR-AGENT n'a pas de dépôt propre.
- **À revoir si :** CADR-AGENT prend du code hors de la page, ou la v3 démarre.
