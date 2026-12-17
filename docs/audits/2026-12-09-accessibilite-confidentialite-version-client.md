# Audit d'accessibilité et de confidentialité — version client

Date : 2026-12-09 · Base : `actualisation` = e7a2d43 (même page que `main` = 022b994, seul un commit de documentation les sépare) · Page auditée : `cadrage-client.html?mode=client`.

## Cadrage

- **Objet** : vérifier que la version client peut être remplie par tous (clavier, lecteur d'écran, contrastes, téléphone) et qu'elle protège les réponses du client (stockage local, réseau, information RGPD).
- **Question** : la page peut-elle être envoyée à un premier vrai client en l'état ?
- **Hors périmètre** : outil interne (`cadrage-client.html` sans paramètre), envoi du dossier (D4, `docs/plans/plan-envoi-cadrage-submit.md`), correction du code (ce rapport ne modifie que la documentation).
- **Méthode** : lecture de la page, puis essais dans Chromium (Playwright 1.63) servi en local : axe-core 4 (règles WCAG 2.0 à 2.2 A et AA, bonnes pratiques), parcours au clavier (80 tabulations), profil iPhone 13 (390 × 664) et largeur 320 px, relevé des requêtes, du stockage et des cookies. Données fictives seulement.
- **Référentiels** : [WCAG 2.2](https://www.w3.org/TR/WCAG22/) (niveau AA, base du RGAA 4.1) ; [CNIL, information des personnes](https://www.cnil.fr/fr/conformite-rgpd-information-des-personnes-et-transparence) ; [CNIL, cookies et traceurs](https://cnil.fr/fr/cookies-traceurs-que-dit-la-loi). Aucun constat juridique de ce rapport n'est un avis juridique.

## Audits relus

- Audit du code et des tests du 2026-12-09 (avant la PR #16) : 6 constats corrigés par #16. Il avait vérifié l'absence d'insertion HTML du texte saisi et la séparation des clés de stockage par mode ; ces points ne sont pas rejoués ici.
- Décision D6 (`docs/plans/plan-global-cadrage-client.md`) : conservation 3 ans après le dernier contact, annoncée sous le moyen de contact. Le constat C1 complète D6, il ne la contredit pas.

## Constats

> Suivi au 2026-12-17 : C1 à C5 traités par `docs/plans/plan-mention-donnees-mentions-legales.md` (notice « Vos données », mentions légales, CSP). L'identité du responsable reste à renseigner dans `LEGAL` après l'immatriculation ; `npm run check:publication` bloque la publication tant qu'elle manque.

Statut : **V** vérifié par un essai, **L** vérifié par lecture du code, **D** déduit, **N** non vérifié.

### Graves

| # | Constat | Preuve | Conséquence | Statut |
|---|---------|--------|-------------|--------|
| ⚠ A1 | Les 24 cases du tableau « Après la mise en ligne » (§7) n'ont aucun nom : ni `label`, ni `aria-label`. | axe `label` : 24 éléments ; `buildAfterTable()` crée les cases sans nom. | Un lecteur d'écran annonce 24 fois « case à cocher » sans la tâche ni la personne. La section 7 ne peut pas être remplie sans la vue. WCAG 1.3.1 et 4.1.2 (A). | V |
| ⚠ A2 | 5 listes déroulantes sans nom : type et importance de chaque besoin (§5), période et HT/TTC du budget (§6). | axe `select-name` : `.moscow-type`, `.moscow-priority`, `#budget_setup_tax`, `#budget_recurring_period`, `#budget_recurring_tax`. | L'importance des besoins, cœur du cadrage, ne se règle pas au lecteur d'écran. WCAG 4.1.2 (A). | V |
| ⚠ A3 | Le focus des cases à cocher est invisible : `input:focus { outline: none }` s'applique aussi aux cases, et l'ombre qui le remplace a une opacité de 0,1. | Style calculé au focus : `outline: none`, `box-shadow: rgba(37,99,235,.1) 0 0 0 3px` ; capture d'écran : aucune différence visible. | 51 cases (27 « Je ne sais pas encore » et 24 au §7) : la personne au clavier ne sait pas où elle est. WCAG 2.4.7 (AA). Les champs texte gardent un indicateur faible (bordure bleue de 1 px). | V |
| ⚠ A4 | Sur téléphone, l'en-tête collant occupe 270 px sur 664 (41 % de l'écran), 334 px sur 640 à 320 px de large (52 %), 205 px sur 400 en zoom 200 %. Les champs focalisés en remontant passent dessous. | Profil iPhone 13 : en remontant de 25 champs au clavier (ou depuis un clavier Bluetooth), 19 sont entièrement cachés sous l'en-tête. | Moins de la moitié de l'écran reste pour répondre, alors que la version client est pensée pour le téléphone et la dictée. WCAG 2.4.11 (AA, focus masqué) et 1.4.10 (reflow). Rejoint la tâche ouverte « Alléger l'en-tête de la version client ». | V |
| ⚠ C1 | La mention sous le moyen de contact donne la finalité et la durée (D6), mais pas les autres informations exigées à la collecte : identité et coordonnées du responsable, base légale, destinataires, caractère facultatif des réponses, droits (accès, rectification, effacement…), droit de réclamation auprès de la CNIL. | Page, ligne 414 ; liste de la CNIL (information des personnes, collecte directe). | Information incomplète dès le premier vrai client. L'identité du responsable dépend de l'activité, décidée hors de ce dépôt. | L |

### Moyens

| # | Constat | Preuve | Conséquence | Statut |
|---|---------|--------|-------------|--------|
| A5 | 6 contrastes de texte insuffisants : sous-titre et « Dernière sauvegarde » (3,61:1, blanc à 75 % sur bleu), boutons « Enregistrer » et « Ouvrir » (3,97:1), « Recommencer » (4,41:1), mot « Important » de la légende (3,18:1, orange `#d97706`). | axe `color-contrast`, 6 éléments ; seuil 4,5:1. | Lecture difficile en extérieur ou avec une vue basse. WCAG 1.4.3 (AA). | V |
| A6 | Champs nommés seulement par leur exemple : les 4 montants du budget s'annoncent « Ex : 600 € », « Ex : 900 €»…, le besoin du §5 « Ex : Pouvoir faire une demande en ligne », la précision d'une réponse inconnue « Une précision ? … ». L'intitulé « Quel budget envisagez-vous ? » est un `label` sans champ associé. | Lignes 526, 536-546 ; `appendMoscowRow()`. | Sans la vue, « minimum » ou « maximum » et « mise en place » ou « récurrent » sont perdus ; l'exemple disparaît dès la saisie. WCAG 1.3.1 et 3.3.2 (A). | L |
| A7 | Le bouton de suppression d'un besoin s'appelle « × » ; « Supprimer » n'est que dans `title`. | `makeDeleteBtn()` ; essai : `textContent` = « × », pas d'`aria-label`. | Annoncé « multiplication » ou « fois », sans dire quel besoin il supprime. WCAG 4.1.2 (A), 2.4.6 (AA). | V |
| A8 | Aucun attribut `autocomplete` : nom de la structure (`organization`), interlocuteur (`name`). | Lecture des champs §1. | Pas de remplissage automatique ; WCAG 1.3.5 (AA, identifier la finalité des champs). | L |
| A9 | Taille de texte des champs 12,8 à 14 px, sous 16 px. | Profil iPhone 13 : tailles relevées 12,8 / 13,6 / 14,08 px. | Safari iOS agrandit la page à chaque champ touché, ce qui gêne la saisie et la dictée. Comportement connu d'iOS, non observé sur un vrai iPhone. | D |
| C2 | Les réponses restent dans le stockage local du navigateur sans limite de durée, après le téléchargement comme après l'envoi. Seul « Recommencer » les efface, et la page ne le dit pas. | Essai : saisie, téléchargement, page fermée puis rouverte : réponses et « Dernière sauvegarde » toujours là. | Sur un appareil partagé (ordinateur familial, poste d'accueil), la personne suivante lit les réponses. La durée D6 (3 ans) vaut pour la copie du prestataire, pas pour celle du navigateur du client, qui n'est encadrée par rien. | V |
| C3 | Pas de mentions légales sur la page publiée. | Lecture de la page et de `index.html`. | Une page publiée par un professionnel doit en principe en porter (LCEN). Leur contenu dépend de l'activité, décidée hors de ce dépôt. | N (portée juridique non vérifiée) |

### Mineurs

| # | Constat | Preuve | Statut |
|---|---------|--------|--------|
| A10 | En-tête de colonne vide au-dessus des boutons de suppression (§5). | axe `empty-table-header`. | V |
| A11 | 21 boutons « Reprendre l'exemple » au nom identique, sans la question concernée. | Parcours au clavier. | V |
| A12 | « Dernière sauvegarde » n'est pas une zone annoncée (`aria-live`) : la sauvegarde automatique n'est jamais confirmée au lecteur d'écran. WCAG 4.1.3 (AA), effet faible. | Lecture, ligne 359. | L |
| A13 | « Télécharger mes réponses » a la couleur de fond de l'en-tête : pas de contour visible, il se lit comme un texte et non comme un bouton. | Capture iPhone 13. | V |
| A14 | Boutons « Reprendre l'exemple » de 22 px de haut (moins que les 24 px de WCAG 2.5.8, accepté grâce à l'espacement ; loin des 44 px conseillés au toucher). | Mesure iPhone 13 ; axe `target-size` sans erreur. | V |
| C4 | « Rien n'est envoyé sur un serveur » est exact pour les réponses, mais l'hébergeur enregistre l'adresse IP de chaque visite (GitHub Pages aujourd'hui, o2switch demain). | [Documentation GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) : l'adresse IP des visiteurs est enregistrée pour la sécurité. | V (doc) |
| C5 | Pas de politique de sécurité du contenu (CSP). Sans effet aujourd'hui (aucune ressource externe), elle empêcherait qu'un ajout futur (police, statistiques) parte vers un tiers sans qu'on le voie. | Lecture de l'en-tête de la page. | L |

## Ce qui tient

- **Clavier** : ordre logique (boutons de l'en-tête, puis questions dans l'ordre de la page), tous les contrôles atteignables, aucun piège ; le sélecteur de fichier caché est ouvert par un vrai bouton.
- **Structure** : `lang="fr"`, titre de page, repères `header` / `main` / `footer`, titres h1 → h2 → h3 dans l'ordre.
- **Libellés** : les 26 questions en texte libre, le type de contact et les cases « Je ne sais pas encore » ont un nom correct.
- **Reflow** : à 320 px, aucun défilement horizontal de la page ; seuls les tableaux défilent dans leur cadre (exception admise).
- **Réseau** : une seule requête, la page elle-même ; aucune ressource tierce, aucun cookie, rien dans `sessionStorage`.
- **Stockage** : une clé par mode (`cadrage_client_autonome_v1` pour le client), effacée par « Recommencer ». La sauvegarde automatique sert le service demandé par la personne, comme un panier d'achat : elle entre dans les traceurs dispensés de consentement listés par la CNIL (D).
- **D6** : la durée annoncée (3 ans) est celle du plan global.

## Non vérifié

- Lecteurs d'écran réels (VoiceOver, TalkBack, NVDA) : axe et l'arbre d'accessibilité de Chromium seulement.
- Vrai iPhone et vrai Android (zoom de Safari, A9).
- En-têtes HTTP de la page publiée sur GitHub Pages : hôte refusé par le réseau de la session d'audit.

## Recommandation

Avant d'envoyer le lien à un premier vrai client : une PR de correctifs d'accessibilité (A1 à A8, A10 à A13), avec des tests Playwright et axe ajoutés à `npm test` pour que ces constats ne reviennent pas ; l'en-tête (A4) se traite avec la tâche « Alléger l'en-tête de la version client » déjà ouverte. Ensuite, une mention d'information complète (C1, C2, C4) et des mentions légales (C3), dès que l'identité du responsable est fixée.

Pistes de correction (à valider dans un plan de code) :

- A1 : `aria-label` sur chaque case, du type « Support utilisateurs : vous ».
- A2, A6 : `aria-label` sur les listes et les montants (« Budget de mise en place, minimum »), `fieldset` et `legend` pour le budget.
- A3 : supprimer `outline: none` et utiliser `:focus-visible` avec un contour de 2 px contrasté.
- A4 : en-tête non collant sous 640 px, ou réduit à une barre d'une ligne ; `scroll-padding-top` pour le reste.
- A5 : sous-titre en blanc plein, boutons secondaires plus sombres, « Important » en `#b45309`.
- A7 : `aria-label="Supprimer le besoin : <texte>"`.
- A9 : `font-size: 16px` sur les champs sous 640 px.
- C2 : phrase sous les boutons : « Vos réponses restent sur cet appareil jusqu'à ce que vous cliquiez sur Recommencer. Sur un appareil partagé, cliquez-y après l'envoi. »
- C1 : bloc « Vos données » repliable (responsable, finalité, base légale, destinataire, durée D6, droits, CNIL), en reprenant le [modèle de mention de la CNIL](https://www.cnil.fr/fr/modele/mention/formulaire-de-collecte-de-donnees-personnelles).
