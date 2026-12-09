# Plan global — cadrage-client

Estimé : à définir · Réel : — · Liste : project-operating-system · Mis à jour : 2026-12-09

## TL;DR

Le critère de reprise du portefeuille (« un client ou une soutenance en a besoin ») est rempli : le projet CLI-01 en a besoin maintenant. Le projet est donc à réactiver, avec une fin identifiable et 5 grandes tâches. Ordre : aligner la gouvernance, fusionner les HTML, ajouter l'import/export JSON, la traçabilité, puis valider sur CLI-01.

## 1. Fin du projet (définition de « fini »)

L'outil est fini en v2 quand :

- un cadrage complet (CLI-01) a été mené de bout en bout avec l'outil, version client comprise ;
- chaque cadrage se sauvegarde et se recharge en fichier JSON, hors du navigateur ;
- chaque réponse peut être marquée « inconnu », chaque décision a une raison et un « à revoir si » ;
- une seule page HTML à maintenir ; documentation et CLAUDE.md alignés sur Productivity.

Au-delà (v3, hors périmètre) : modèles par type de projet, CADR-AGENT branché sur le format JSON.

## 2. Infrastructure disponible

Offre o2switch Cloud souscrite pour 3 ans, Nextcloud lié. Elle couvre l'hébergement de l'outil (statique) et, si besoin, des sites clients isolés en sous-comptes (Lunes). Héberger le site d'un client sur ce compte implique un contrat d'hébergement, une refacturation et une réversibilité prévue.

nextcloud-middleware n'est pas sur o2switch : il tourne sur un VPS Scaleway, machine en région Berlin (Allemagne), hôte `middleware-prod` (Productivity, ADR-018, contexte ; registre des accès `docs/acces/index.md`).

## 3. Décisions à prendre avant de démarrer

| # | Question | Recommandation | Pourquoi |
|---|----------|----------------|----------|
| D1 | Liste de référence | project-operating-system | Déjà prévue par TASK_ROUTING §3/§5 et le YAML ; Soutenance reste pour le dossier CDA |
| D2 | Tâche à double usage (outil + CDA) | Liste project-operating-system, mention « CDA » dans la description | Le résultat est l'outil ; la soutenance le réutilise |
| D3 | Où publier l'outil | Sous-domaine du futur domaine (ex. cadrage.domaine.fr) sur l'offre o2switch Cloud, déployé depuis main. Dépôt passé en privé après le déploiement vérifié ; GitHub Pages s'arrête alors | Domaine pro, hébergement en France, à côté du Nextcloud. Un push sur actualisation (staging) ne doit jamais être public |
| D4 | POST /cadrage/submit (ADR-010, sur nextcloud-middleware) | Garder, mais après GT3 : le schéma JSON de l'outil devient le contrat de l'endpoint | L'outil reste « zéro backend » (l'endpoint vit dans le middleware). Un seul format pour le fichier et l'envoi ; en attendant, le client envoie son fichier JSON. Tranchée le 2026-12-09 : envoi par boîte aux lettres scellée (option C), l'envoi du fichier JSON restant le mode d'attente et le repli (option B) ; détail dans `docs/plans/plan-envoi-cadrage-submit.md` |
| D5 | Où consigner les décisions de l'outil | docs/decisions/ dans cadrage-client | Les décisions vivent avec le code ; Productivity garde le routage |
| D6 | Conservation des données client | Tranchée le 2026-12-08 : cadrages (fichiers JSON et exports) et moyen de contact conservés en local, hors dépôt, 3 ans après le dernier contact avec le client, puis supprimés | Repère : référentiel CNIL « gestion des activités commerciales », §7 (prospects : 3 ans après la collecte ou le dernier contact), pas un avis juridique. Durée annoncée au client sous le champ « moyen de contact » (RGPD art. 13.2.a). Rien n'est conservé hors du poste. |
| D7 | CLI-01 et CADR-AGENT | CLI-01 : suivi hors de ce dépôt. CADR-AGENT : grande tâche future de cadrage-client (v3) | Aujourd'hui aucun des deux n'est suivi dans Nextcloud |

## 4. Grandes tâches (5)

### GT1 — Aligner la gouvernance du dépôt · Documentation · priorité Basse

- Corriger le CLAUDE.md : liste project-operating-system, retrait « 5 listes » et « pas de liste dédiée », structure à 3 fichiers HTML, branche publiée.
- Mettre à jour le README : rôle de chaque fichier, publication, lien vers la version client.
- Ajouter le schéma Mermaid du parcours (pas de licence open source).
- Corriger la description de la tâche terminée « Créer repo GitHub » (origin désormais configuré).
- Ajouter docs/plans/ (ce plan) et docs/decisions/.
- Choisir et acheter le domaine, puis déployer main sur le sous-domaine (cPanel, Git Version Control, clé de déploiement SSH en lecture seule).
- Passer le dépôt en privé une fois le déploiement vérifié (GitHub Pages s'arrête alors).

### GT2 — Fusionner les deux pages HTML · Architecture + Dev · fait le 2026-12-07 (bf9f58a)

- Une seule page, mode client activé par paramètre d'URL (`?mode=client`), sans données dans l'URL.
- index.html devient une page d'accueil à deux liens (outil interne / version client).
- Préalable à GT3 et GT4 : chaque évolution ne sera faite qu'une fois.
- client.html est gardé comme redirection vers ?mode=client, pour les liens déjà envoyés.

### GT3 — Import/export JSON · Dev · fait le 2026-12-08 (a53bb23, format : `docs/schema-cadrage-v1.md`)

- Export « Sauvegarder le dossier » et import « Ouvrir un dossier » (format versionné).
- La version client exporte le même JSON ; l'outil interne l'importe sans ressaisie.
- Le schéma JSON versionné sert de contrat à POST /cadrage/submit (première étape de la tâche ouverte : schéma, codes de réponse, jeton anti-robot).
- L'endpoint lui-même reste une tâche nextcloud-middleware, à faire après GT3, sur le VPS Scaleway du middleware (§2).

### GT4 — Traçabilité · Dev · page alignée sur le canevas version 2 le 2026-12-07 (b2f2773)

- Canevas `cadrage-projet-client.md` mis à jour d'abord (seule spec de référence).
- Case « inconnu / à confirmer » par réponse et liste des inconnues dans l'export.
- Notes de décision au format fixe : décision, raison, date, à revoir si.
- Colonne « pourquoi / source » dans le MoSCoW ; compteur Must/Should/Could/Won't ; heure de dernière sauvegarde.
- Fait avant GT3 : le schéma JSON naîtra avec les états de réponse et les champs du canevas version 2. Reste le champ « moyen de contact » : D6 étant fixée (2026-12-08), il s'affiche avec sa mention dans GT3.

### GT5 — Valider sur le terrain (CLI-01) · priorité Moyenne

Déroulé et liste de contrôle : `docs/plans/gt5-deroule-terrain.md`.

- Tester la dictée vocale sur la version client (en cours, tâche Nextcloud créée).
- Mener le cadrage CLI-01 avec l'outil, dans un espace privé (rien dans le dépôt).
- Retour d'expérience : ce qui a manqué, corrections v2, décision de clôture.

## 5. Ordre et dépendances

GT1 → GT2 → GT3 → GT4, et GT5 démarre dès GT3 livrée (le JSON protège les données du client). L'endpoint POST /cadrage/submit suit GT3, côté nextcloud-middleware. GT1 peut se faire en une session ; GT2 et GT3 sont les plus lourdes.

## 6. Points à vérifier

- GitHub Pages publie main depuis le 2026-12-05, jusqu'au passage en privé.
- Origine CORS et adresse de l'endpoint : l'outil (o2switch) et le middleware (VPS Scaleway) sont sur deux hôtes distincts ; voir `docs/plans/plan-envoi-cadrage-submit.md` §5.
- Ligne Estimé / Réel à ajouter sur la tâche ouverte, selon les conventions globales.
