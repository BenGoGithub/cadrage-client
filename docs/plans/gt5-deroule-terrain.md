# GT5 — Déroulé du cadrage terrain et liste de contrôle

Mis à jour : 2026-12-09 · Grande tâche : GT5 du plan global (`docs/plans/plan-global-cadrage-client.md`) · Client : CLI-01

## TL;DR

Fiche à suivre pour mener le premier cadrage réel avec l'outil, de l'envoi de la version client au retour d'expérience. Elle ne contient aucune donnée de client : le client est désigné par son code (CLI-01), et tout ce qu'il remplit reste hors du dépôt, en local (décision D6).

## Sommaire

1. Règle de données
2. Prérequis
3. Déroulé en six temps
4. Liste de contrôle
5. Grille du retour d'expérience
6. Critère de clôture de GT5

## 1. Règle de données

Le dépôt est public. Aucun fichier issu du cadrage n'y entre : dossier JSON, export Markdown, PDF, notes d'entretien, captures d'écran. Tout est rangé dans l'espace privé du client, sur le poste, sous son code. Durée de conservation : 3 ans après le dernier contact, puis suppression (D6).

Le retour d'expérience qui revient dans le dépôt (issues, corrections, décisions) parle de l'outil, jamais du client : pas de nom, pas de citation de réponse, pas de détail métier qui permette de le reconnaître. On écrit « un champ de la section 6 ne couvrait pas le cas », pas ce que le client a répondu.

## 2. Prérequis

| Prérequis | Pourquoi | Où le vérifier |
|-----------|----------|----------------|
| GT3 publiée sur `main` (dossier JSON dans la version client) | Le client renvoie un fichier au lieu de recopier ses réponses | Comparer `main` et `actualisation` sur GitHub |
| Adresse de la version client choisie (GitHub Pages de `main` en attendant le sous-domaine) | Le lien envoyé au client doit rester valable pendant tout le cadrage | Ouvrir le lien dans une fenêtre privée |
| Espace privé du client créé sur le poste | Recevoir le dossier JSON et les exports hors du dépôt | Poste de travail |
| Canal d'envoi du dossier convenu avec le client (e-mail en pièce jointe par défaut) | `POST /cadrage/submit` n'existe pas encore (D4) | — |
| Navigateur de travail sans ancienne saisie (`↺ Réinitialiser` si besoin) | Ne pas mélanger deux cadrages dans l'autosave | Outil interne |

⚠️ Tant que le dépôt est public et que la version client est servie par GitHub Pages, la page est publique, mais les réponses ne quittent jamais le navigateur du client sauf s'il envoie son fichier. Le dire au client en une phrase.

## 3. Déroulé en six temps

### Temps 1 — Préparer (avant tout contact)

Relire les sections 1 à 7 de la version client sur un téléphone et sur un ordinateur. Noter, pour l'entretien, les questions qui risquent d'être mal comprises. Préparer le message d'envoi : lien de la version client, ce qu'on attend (remplir ce qu'il sait, cocher « Je ne sais pas encore » pour le reste), comment renvoyer le fichier, la durée de conservation.

### Temps 2 — Envoyer la version client

Envoyer le lien `cadrage-client.html?mode=client`. Pas de données dans l'URL. Donner un délai de retour. Rappeler le conseil de dictée vocale affiché en tête de page.

### Temps 3 — Recevoir et ouvrir le dossier

Ranger le fichier JSON reçu dans l'espace privé du client, sans le renommer d'abord (garder l'original). Dans l'outil interne : `↺ Réinitialiser` si une saisie traîne, puis `📂 Ouvrir un dossier`. Vérifier que les sections 1 à 7 et les cases « à confirmer » sont reprises sans ressaisie. Si l'ouverture échoue, noter le message exact pour le retour d'expérience et reprendre la saisie à la main pendant l'entretien.

### Temps 4 — Entretien (partie 1 puis partie 2)

Partie 1 (sections 1 à 4) : compléter et reformuler avec le client, lever ce qui peut l'être tout de suite. Toute réponse manquante est cochée « à confirmer » avec une précision, jamais laissée vide ni inventée.

Partie 2 (sections 5 à 8) : MoSCoW avec un « pourquoi » et une source pour chaque ligne, contraintes, qui fait quoi après la mise en ligne, jalons. Chaque choix structurant devient une note de décision (date, décision, raison, source, à revoir si). Une raison sans preuve s'écrit « inconnu ».

Pendant l'entretien, `💾 Sauvegarder le dossier` à chaque fin de section : l'autosave du navigateur n'est pas une sauvegarde.

### Temps 5 — Valider (section 9)

Exporter l'export client (Markdown ou PDF par `Ctrl+P`), l'envoyer au client avec la liste des inconnues, et obtenir l'accord par signature ou par mail de confirmation. Noter la date et le mode en section 9. Toute demande arrivée après la validation va en avenant ou en phase ultérieure.

### Temps 6 — Clore et ranger

Sauvegarder le dossier final, l'export complet et la preuve de validation dans l'espace privé du client. Puis `↺ Réinitialiser` dans chaque navigateur utilisé, pour ne rien laisser dans l'autosave. Remplir la grille du retour d'expérience (§5) le jour même.

## 4. Liste de contrôle

À cocher sur une copie locale, pas dans le dépôt.

**Avant l'envoi**

- [ ] `main` contient GT3 et la version client affiche « 💾 Enregistrer » (avant l'allègement de l'en-tête : « 💾 Enregistrer mon dossier »)
- [ ] Lien de la version client testé sur téléphone et ordinateur, en fenêtre privée
- [ ] Espace privé CLI-01 créé sur le poste
- [ ] Message d'envoi prêt : lien, consignes, canal de retour, délai, durée de conservation
- [ ] Dictée vocale testée sur la version client (téléphone Android et iPhone si possible)

**Réception**

- [ ] Fichier JSON rangé dans l'espace privé, original conservé
- [ ] Ouvert dans l'outil interne sans ressaisie, cases « à confirmer » reprises
- [ ] Anomalies d'ouverture notées (message exact)

**Entretien**

- [ ] Sections 1 à 4 complétées, aucune réponse inventée
- [ ] MoSCoW : chaque ligne a une priorité, un pourquoi et une source
- [ ] Section 7 : chaque tâche a au moins un responsable ou « à confirmer »
- [ ] Jalons datés
- [ ] Notes de décision au format fixe
- [ ] Liste des inconnues : chaque ligne a « qui la lève » et « pour quand »
- [ ] Dossier sauvegardé en fichier à chaque fin de section

**Validation et clôture**

- [ ] Export client envoyé avec la liste des inconnues
- [ ] Accord écrit reçu, date et mode notés en section 9
- [ ] Dossier final, export complet et preuve d'accord rangés dans l'espace privé
- [ ] Autosave vidé (`↺ Réinitialiser`) dans chaque navigateur utilisé
- [ ] Échéance de suppression notée (3 ans après le dernier contact)
- [ ] Rien du cadrage dans le dépôt (`git status` propre)
- [ ] Grille du retour d'expérience remplie

## 5. Grille du retour d'expérience

À remplir le jour de la clôture. Seules les constatations sur l'outil, rédigées sans donnée du client, reviennent dans le dépôt (issue ou note de décision).

| Thème | Question | Constat | Suite (correction v2, v3, rien) |
|-------|----------|---------|----------------------------------|
| Version client | Le client a-t-il compris chaque question sans aide ? Lesquelles ont bloqué ? | | |
| Dictée vocale | A-t-elle servi ? Sur quel appareil ? Ce qui a gêné | | |
| Dossier JSON | Envoi et ouverture sans ressaisie ? Message d'erreur éventuel | | |
| « À confirmer » | Combien d'inconnues au retour, combien levées à la validation ? | | |
| Partie 2 | Un champ a-t-il manqué pour noter un choix ? | | |
| Notes de décision | Le format fixe a-t-il suffi ? | | |
| Exports | Markdown et PDF lisibles par le client ? | | |
| Durée | Temps passé par temps du déroulé | | |
| Manques | Ce que l'outil n'a pas couvert et qu'il a fallu noter ailleurs | | |

## 6. Critère de clôture de GT5

GT5 est faite quand un cadrage CLI-01 complet a été mené avec l'outil, version client comprise, jusqu'à l'accord écrit (définition de « fini », §1 du plan global), et que chaque ligne de la grille a une suite décidée : correction v2 (issue ouverte), report v3, ou rien. La décision de clôture de la v2 se prend ensuite, à partir de ces suites.
