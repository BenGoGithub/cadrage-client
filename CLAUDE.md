<!-- template-version: v1.2 -->
# CLAUDE.md — Outil de cadrage client interactif

Fichier de référence lu à chaque session.

---

## Règles absolues — Sécurité

- Ne jamais commiter `.env`, `.env.*`, `*.local`.
- Ne jamais inclure de secrets, clés API ou tokens dans le code ou les commits.
- Ne jamais commiter de données client (cadrages remplis, exports JSON ou Markdown) : ils sont conservés hors dépôt, en local.
- Validation explicite requise avant toute action destructive (suppression, force-push, etc.).
- Écriture par une session Claude : la documentation s'écrit directement, sans accord préalable ; le code s'écrit après accord de Ben sur le plan présenté ; un fichier de règles (CLAUDE.md, .claude/, .github/, ADR) se modifie après accord de Ben sur l'avant/après.

---

## Préférences générales

- **Langue** : répondre en français. Commentaires et docstrings en anglais ; commits en français.
- **Commits** : messages en français, conventionnels (préfixe `feat:`, `fix:`, `docs:`, `chore:` en anglais, description en français), pas de `Co-Authored-By`. Les messages antérieurs au 2026-12-08 restent tels quels.
- **Aucune mention d'un assistant IA** dans les commits, le code ou les commentaires.
- **DRY / KISS / Clean Code** — pas d'abstraction prématurée.
- **Commandes shell** : une commande par bloc.

---

## Contexte projet

- **Nom** : Outil de cadrage client interactif
- **Type** : artefact web autonome — livrable client + support soutenance CDA
- **Objectif** : cadrer un projet web client avant développement, réutilisable sur tous les futurs clients
- **Stack** : HTML / CSS / JS vanilla, zéro dépendance, zéro backend, CSS et JS inline dans chaque page
- **Structure** :
  - `cadrage-client.html` — page unique, deux modes : outil interne complet (sections 1–9, liste des inconnues, notes de décision) par défaut, version client avec `?mode=client` (sections 1–7). Les textes propres à chaque mode sont dans la table `MODES` du script.
  - `index.html` — page d'accueil à deux liens (outil interne, version client)
  - `client.html` — redirection vers `cadrage-client.html?mode=client` (anciens liens envoyés aux clients)
  - `charte-graphique.html` — charte graphique à remplir, page autonome (spec : `docs/modeles/trame-charte-graphique.md`)
  - `docs/modeles/` — trames réutilisables (charte graphique)
  - `cadrage-projet-client.md` — canevas source / spec des 9 sections, libellés interne et client (seule spec de référence ; l'outil suit la version 2)
  - `docs/plans/` — plans d'évolution
  - `docs/decisions/` — décisions propres à l'outil
  - `README.md` — description, usage, déploiement
- **Plan en cours** : `docs/plans/plan-global-cadrage-client.md`

---

## Workflow Git

- Branches : `actualisation` (staging) → `main` (prod / publication, branche par défaut)
- Dépôt public jusqu'au passage en privé, après le déploiement vérifié. `main` sera déployé sur `cadrage.<domaine>.fr` (domaine à choisir, cPanel Git Version Control). Au 2026-12-08, GitHub Pages publie `main`.
- Une fusion dans `actualisation` ne déploie rien : la publication est un geste de Ben, `actualisation` → `main`.
- Flux montant : `feat/*` | `fix/*` | `docs/*` | `chore/*` | `claude/<sujet>` → `actualisation` → `main`
- Une session Claude pousse sur `claude/<sujet>` seulement, créée depuis `actualisation` à jour, et ouvre une PR vers `actualisation` ; elle ne fusionne jamais.
- Fusion en squash vers `actualisation` par Ben ; Ben seul mergeur vers `main`
- Pas de `--no-verify`, pas de force-push sans validation explicite
- Toute évolution de l'outil de cadrage se fait dans `cadrage-client.html` seul, celle de la charte dans `charte-graphique.html` seul : `index.html` et `client.html` ne contiennent aucune logique
- Contrôle avant commit : prek (`.pre-commit-config.yaml`). Installation une fois par clone : `uv tool install prek==0.5.7`, puis `prek install`. Aucun `core.hooksPath` (il désactive le hook).

---

## Workflow Tâches

- Liste Nextcloud : **`project-operating-system`** (TASK_ROUTING §3 et §5, `nextcloud-structure.yaml`).
- Tâche à double usage outil + soutenance : liste `project-operating-system`, mention « CDA » dans la description. La liste `Soutenance` reste réservée au dossier CDA.
- Forme : tâches et sous-tâches (pas de board Deck pour ce dépôt).
- Avant toute création de tâche : proposer le bloc prévu par TASK_ROUTING §1 et attendre confirmation.
- Suivre `docs/TASK_ROUTING.md` du repo Productivity pour tout arbitrage de routing.
