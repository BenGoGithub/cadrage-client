# ADR-004 : Le dossier client est envoyé scellé (boîte aux lettres), le fichier JSON reste le repli

- **Date :** 2026-12-09
- **Statut :** acceptée
- **Origine :** plan global, D4 ; ADR-010 du dépôt Productivity (amendé le 2026-12-09)
- **Contexte :** l'ADR-010 prévoyait un envoi direct (formulaire → nextcloud-middleware → note et tâche Nextcloud). La règle du 2026-12-07 (amendement de l'ADR-018 de Productivity) veut que les données d'un client restent en local.
- **Options envisagées :** A. ADR-010 tel quel ; B. pas d'endpoint, le client envoie son fichier JSON ; C. boîte aux lettres scellée ; D. abandon de l'envoi direct. Comparaison : `docs/plans/plan-envoi-cadrage-submit.md` §2.
- **Décision :** C, avec B comme mode d'attente et comme repli. La page chiffre le dossier dans le navigateur (Web Crypto, clé publique) ; le middleware ne garde qu'un fichier illisible et crée une tâche neutre « Cadrage reçu — réf. R-… » ; le déchiffrement se fait sur le poste. Un fichier scellé non relevé est effacé du serveur au bout de 30 jours, avec une alerte. Le schéma JSON (`docs/schema-cadrage-v1.md`) est le contrat de l'endpoint. L'outil reste sans backend : l'endpoint vit dans nextcloud-middleware.
- **Raison :** seule option qui garde l'envoi direct sans contredire la règle du 2026-12-07 ; reste dans l'esprit de l'ADR-010 (pas de service tiers). Tranchée le 2026-12-09 (83f4c9f). La garde de 30 jours empêche le serveur de devenir un lieu de conservation (ADR-003).
- **Ce qu'on abandonne :** le serveur ne valide plus que l'enveloppe, pas le contenu ; la clé privée devient un point critique (perte = dossiers illisibles) ; un dossier non relevé en 30 jours est perdu et doit être renvoyé.
- **À revoir si :** la clé privée ne peut pas être sauvegardée de façon sûre, ou la relève sur le poste se révèle trop lourde à l'usage.
