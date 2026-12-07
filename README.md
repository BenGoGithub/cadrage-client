# Outil de cadrage projet client

Formulaire web interactif pour cadrer un projet client avant développement.
Zéro dépendance — chaque page est un fichier HTML autonome à ouvrir ou héberger.

**En ligne** (à venir) : outil interne `https://cadrage.<domaine>.fr/` · version client `https://cadrage.<domaine>.fr/client.html`

---

## Stack

HTML / CSS / JS vanilla · CSS et JS inline · Zéro backend · Zéro CDN

## Fonctionnalités

- **8 sections** : recueil du besoin (1–4) + cadrage du périmètre (5–8)
- **MoSCoW** : table de fonctionnalités avec priorités dynamiques (Must / Should / Could / Won't)
- **Jalons** : table préremplie avec les 5 étapes standard, éditables
- **Autosave** : sauvegarde silencieuse dans `localStorage` (debounce 300 ms, écriture forcée à la fermeture de l'onglet)
- **Export client** : Markdown des sections 1–8
- **Export complet** : Markdown 1–8 + notes de décision internes
- **Version client** : formulaire allégé à envoyer au client, avec conseil de dictée vocale
- **Impression / PDF** : `Ctrl+P` → rendu propre, boutons masqués

## Comment ça marche

```mermaid
flowchart TD
    T["Modèle<br/>(ce dépôt)"] -->|"Nouveau client"| W["Espace privé<br/>un par client"]
    W --> STAGES

    subgraph STAGES["Cadrage en deux temps. L'outil structure, je décide, le client valide."]
        direction TB
        P1["Partie 1 : Recueil du besoin<br/>1. Contexte client<br/>2. Situation actuelle<br/>3. Problèmes et objectifs<br/>4. Utilisateurs et parcours"]
        P2["Partie 2 : Cadrage du périmètre<br/>5. Périmètre MoSCoW<br/>6. Contraintes et non-fonctionnel<br/>7. Livrables et jalons"]
        V["8. Validation client<br/>signature ou mail de confirmation"]
        E["Export<br/>Markdown client, Markdown complet, PDF"]
        P1 --> P2 --> V --> E
    end

    STAGES -.- D["En continu : notes de décision<br/>choix, justification, à revoir si..."]
    STAGES -.- G["Garde-fous<br/>aucune donnée client dans le dépôt,<br/>rien d'inventé"]
    V -->|"Hors périmètre"| A["Avenant ou phase ultérieure"]
```

## Usage

### Par double-clic

Ouvrir `cadrage-client.html` (usage interne) ou `client.html` (à envoyer au client) dans le navigateur.
Les données sont persistées localement entre les sessions.

### Hébergement

La branche `main` sera déployée sur `cadrage.<domaine>.fr` (hébergement mutualisé, cPanel, Git Version Control) : `index.html` est servi à la racine.
Le travail en cours se fait sur `actualisation` et n'est publié qu'après fusion vers `main`.
Aucune configuration serveur requise : les pages sont statiques.

## Fichiers

| Fichier | Rôle |
|---------|------|
| `cadrage-client.html` | Outil interne complet (HTML + CSS + JS inline) |
| `index.html` | Copie de `cadrage-client.html`, servie à la racine du site |
| `client.html` | Version allégée à envoyer au client, sans notes internes |
| `cadrage-projet-client.md` | Canevas source — spec des 8 sections |
| `docs/plans/` | Plans d'évolution de l'outil |
| `docs/decisions/` | Décisions propres à l'outil |

## Réinitialiser entre deux clients

Bouton **↺ Réinitialiser** dans l'en-tête → vide le `localStorage` et repart de zéro.
Exporter le cadrage avant toute réinitialisation.

## Données client

Les données saisies restent dans le navigateur. Aucun cadrage rempli ni export ne doit être commité : ils sont conservés hors dépôt, en local.

## Licence

Tous droits réservés, pas de licence open source.
