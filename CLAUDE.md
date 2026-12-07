<!-- template-version: v1.2 -->
# CLAUDE.md — Outil de cadrage client interactif

Fichier de référence lu à chaque session.

---

## Règles absolues — Sécurité

- Ne jamais commiter `.env`, `.env.*`, `*.local`.
- Ne jamais inclure de secrets, clés API ou tokens dans le code ou les commits.
- Ne jamais commiter de données client (cadrages remplis, exports JSON ou Markdown) : ils sont conservés hors dépôt, en local.
- Validation explicite requise avant toute action destructive (suppression, force-push, etc.).
- Proposer avant d'agir — ne jamais modifier sans que Ben ait dit « go ».

---

## Préférences générales

- **Langue** : répondre en français. Commits, commentaires et docstrings en anglais.
- **Commits** : conventionnels (`feat:`, `fix:`, `docs:`, `chore:`), pas de `Co-Authored-By`.
- **Aucune mention d'un assistant IA** dans les commits, le code ou les commentaires.
- **Ne jamais produire de code sans demande explicite.**
- **DRY / KISS / Clean Code** — pas d'abstraction prématurée.
- **Commandes shell** : une commande par bloc.

---

## Contexte projet

- **Nom** : Outil de cadrage client interactif
- **Type** : artefact web autonome — livrable client + support soutenance CDA
- **Objectif** : cadrer un projet web client avant développement, réutilisable sur tous les futurs clients
- **Stack** : HTML / CSS / JS vanilla, zéro dépendance, zéro backend, CSS et JS inline dans chaque page
- **Structure** :
  - `cadrage-client.html` — page unique, deux modes : outil interne complet (sections 1–8 + notes de décision) par défaut, version client avec `?mode=client` (sections 1–6, sans notes internes). Les textes propres à chaque mode sont dans la table `MODES` du script.
  - `index.html` — page d'accueil à deux liens (outil interne, version client)
  - `client.html` — redirection vers `cadrage-client.html?mode=client` (anciens liens envoyés aux clients)
  - `cadrage-projet-client.md` — canevas source / spec des 9 sections, libellés interne et client (seule spec de référence ; l'outil est aligné en GT4)
  - `docs/plans/` — plans d'évolution
  - `docs/decisions/` — décisions propres à l'outil
  - `README.md` — description, usage, déploiement
- **Plan en cours** : `docs/plans/plan-global-cadrage-client.md`

---

## Workflow Git

- Branches : `actualisation` (staging) → `main` (prod / publication, branche par défaut)
- Dépôt public jusqu'au déploiement vérifié, puis privé. `main` sera déployé sur `cadrage.<domaine>.fr` (domaine à choisir, cPanel Git Version Control). GitHub Pages publie `main` jusqu'au passage en privé.
- Flux montant : `feat/*` | `fix/*` | `docs/*` | `chore/*` → `actualisation` → `main`
- Fusion en squash vers `actualisation` ; Ben seul mergeur vers `main`
- Pas de `--no-verify`, pas de force-push sans validation explicite
- Toute évolution de l'outil se fait dans `cadrage-client.html` seul : `index.html` et `client.html` ne contiennent aucune logique

---

## Workflow Tâches

- Liste Nextcloud : **`project-operating-system`** (TASK_ROUTING §3 et §5, `nextcloud-structure.yaml`).
- Tâche à double usage outil + soutenance : liste `project-operating-system`, mention « CDA » dans la description. La liste `Soutenance` reste réservée au dossier CDA.
- Forme : tâches et sous-tâches (pas de board Deck pour ce dépôt).
- Avant toute création de tâche : proposer le bloc prévu par TASK_ROUTING §1 et attendre confirmation.
- Suivre `docs/TASK_ROUTING.md` du repo Productivity pour tout arbitrage de routing.
