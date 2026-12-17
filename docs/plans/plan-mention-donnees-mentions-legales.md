# Plan — mention d'information sur les données et mentions légales

Estimé : 1 séance · Réel : ½ séance · Liste : project-operating-system · Mis à jour : 2026-12-17 · Statut : plan accepté le 2026-12-17 (avec le champ téléphone), code livré ; `LEGAL` vide jusqu'à l'immatriculation

## TL;DR

Suite des constats de confidentialité C1 à C5 de l'audit `docs/audits/2026-12-09-accessibilite-confidentialite-version-client.md`, restés ouverts à l'audit de non-régression du 2026-12-11. Une seule livraison dans `cadrage-client.html` et `tests/` : une notice « Vos données » complète (C1, C2, C4), des mentions légales (C3) et une politique de sécurité du contenu (C5).

L'identité de l'éditeur vient d'une seule constante, `LEGAL`, dont les champs restent **vides** jusqu'à l'immatriculation de l'activité (décidée hors de ce dépôt). Tant qu'un champ est vide, la page affiche « à compléter » et le contrôle `npm run check:publication` échoue.

⚠️ Une fusion dans `actualisation` ne publie rien. La publication est le geste `actualisation` → `main`, fait à la main après relecture, et seulement une fois `LEGAL` rempli et `npm run check:publication` réussi.

Ce plan n'est pas un avis juridique. Il reprend les listes officielles citées en §7.

## Sommaire

1. Ce qui existe
2. Une seule source : `LEGAL` et `HOST`
3. Notice « Vos données » (C1, C2, C4)
4. Mentions légales (C3)
5. Politique de sécurité du contenu (C5)
6. Tests et contrôle de publication
7. Sources
8. Hors périmètre et points ouverts

## 1. Ce qui existe

- Sous le moyen de contact (`cadrage-client.html`, champ `contact_value`) : finalité et durée (ADR-003) seulement.
- Pied de page client : « rien n'est envoyé sur un serveur », exact pour les réponses, pas pour l'adresse IP de la visite (C4).
- Rien ne dit que les réponses restent dans le navigateur jusqu'à « Recommencer » (C2).
- Aucune mention légale, aucune CSP.

## 2. Une seule source : `LEGAL` et `HOST`

Dans le script, à côté de `SUBMIT` :

```js
/** Publisher identity (legal notice, data notice). Empty until the business is registered. */
const LEGAL = { name: '', siret: '', address: '', email: '', phone: '' };
/** Current host of the published page (legal notice, data notice). */
const HOST  = { name: '', address: '', phone: '', outsideEU: true };
```

- Les quatre champs prévus (nom, SIRET, adresse, e-mail) plus **le téléphone**, que la fiche officielle F37351 range dans les coordonnées à donner (accepté le 2026-12-17).
- `name` porte la mention « EI » (entrepreneur individuel) exigée par la même fiche.
- `HOST` décrit l'hébergeur actuel (GitHub Pages, hors UE), puis o2switch au déploiement. Nom et adresse relevés dans la [déclaration de confidentialité de GitHub](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement) (rubrique « Contact ») ; elle ne donne aucun téléphone, donc `HOST.phone` reste vide et bloque la publication jusqu'au passage à o2switch ou à un numéro relevé à la source.
- Une fonction `legalValue(key)` rend la valeur, ou « [à compléter] » si elle est vide. Tout l'affichage passe par elle (DRY).

## 3. Notice « Vos données » (C1, C2, C4)

Information en deux niveaux, comme le recommande la CNIL :

- **Premier niveau**, sous le moyen de contact : la phrase actuelle, plus « Qui traite vos données et vos droits : voir “Vos données” ». Lien vers le bloc ci-dessous.
- **Second niveau** : un `<details id="vos-donnees">` repliable en fin de formulaire, dans les deux modes (le moyen de contact est aussi saisi en séance avec l'outil interne). Texte généré depuis `MODES` et `LEGAL`, jamais par insertion HTML du texte saisi :
  - responsable du traitement et contact (`LEGAL.name`, `LEGAL.email`) ;
  - finalité : préparer le projet ;
  - base légale proposée : mesures précontractuelles prises à la demande de la personne (RGPD art. 6.1.b). Piste à confirmer, pas un avis ;
  - réponses facultatives : seules celles données servent, aucune conséquence à laisser un champ vide ;
  - destinataire : le prestataire seul ; hébergeur de la page (`HOST`) et, une fois l'envoi activé, hébergeur du serveur d'envoi, comme sous-traitants ;
  - durée : ADR-003 (3 ans après le dernier contact) ; fichier scellé effacé du serveur au bout de 30 jours (ADR-004), phrase affichée seulement si l'envoi est actif ;
  - **C2** : « Vos réponses restent dans ce navigateur jusqu'à ce que vous cliquiez sur Recommencer. Sur un appareil partagé, cliquez-y après avoir enregistré ou envoyé votre dossier. » Même phrase ajoutée à `.toolbar-help` en version client ;
  - **C4** : « L'hébergeur de cette page enregistre l'adresse IP de chaque visite, pour la sécurité » ; si `HOST.outsideEU`, le dire ;
  - droits : accès, rectification, effacement, limitation, opposition, portabilité, par e-mail à `LEGAL.email` ;
  - réclamation auprès de la CNIL (lien vers [Adresser une plainte](https://www.cnil.fr/fr/adresser-une-plainte)).
- Pied de page client : « rien n'est envoyé sur un serveur » devient « vos réponses ne sont envoyées à aucun serveur » (C4).
- Le bloc n'entre ni dans le dossier JSON, ni dans les exports Markdown, ni à l'impression.

## 4. Mentions légales (C3)

- Un `<details id="mentions-legales">` dans le pied de page de `cadrage-client.html`, deux modes : éditeur (`LEGAL.name`, EI, adresse, SIRET, e-mail, téléphone), directeur de la publication (`LEGAL.name`), hébergeur (`HOST`).
- `index.html` reçoit un lien « Mentions légales » vers `cadrage-client.html#mentions-legales`, sans logique (règle du CLAUDE.md). Le script ouvre le `<details>` si l'ancre le vise.
- Pas de page séparée : elle dupliquerait `LEGAL`.

## 5. Politique de sécurité du contenu (C5)

Balise `<meta http-equiv="Content-Security-Policy">` dans `cadrage-client.html` :

```
default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:;
connect-src 'none'; form-action 'none'; base-uri 'none'
```

- `'unsafe-inline'` reste nécessaire : CSS et JS sont dans la page (choix de l'outil). La CSP sert ici à bloquer toute requête vers un tiers ajoutée par mégarde, pas à contrer une injection.
- `connect-src` passe à l'origine de `SUBMIT.endpoint` le jour où l'envoi s'active. Un test vérifie que les deux concordent.
- `frame-ancestors` ne marche pas en `<meta>` : en-tête serveur, à prévoir au déploiement o2switch.

## 6. Tests et contrôle de publication

Ajouts à `npm test` (Playwright, données fictives) :

1. Notice présente dans les deux modes, avec les dix rubriques du §3 ; « [à compléter] » affiché quand `LEGAL` est vide.
2. Lien du premier niveau vers `#vos-donnees` ; ancre `#mentions-legales` ouvre le bloc.
3. Notice absente du JSON, des exports Markdown et de l'impression.
4. axe : toujours 0 violation en version client.
5. CSP présente ; aucune erreur de CSP en console ; `connect-src` cohérent avec `SUBMIT.endpoint`.
6. Phrase C2 présente sous la barre d'outils client.

Contrôle hors `npm test` : script `npm run check:publication` (Node, sans dépendance) qui échoue si un champ de `LEGAL` ou de `HOST` est vide. Il ne bloque pas les PR vers `actualisation` ; il se lance avant la publication sur `main`.

Commits séparés : le code (`feat:`), puis la documentation (`docs:` : README, statut de ce plan, constats C1 à C5 de l'audit marqués traités).

## 7. Sources

- CNIL, [information des personnes et transparence](https://www.cnil.fr/fr/conformite-rgpd-information-des-personnes-et-transparence) : liste de l'art. 13 RGPD, information au moment de la collecte, approche à plusieurs niveaux.
- CNIL, [exemples de mentions d'information](https://www.cnil.fr/fr/modele/mention/formulaire-de-collecte-de-donnees-personnelles) : formulaire de collecte, à adapter.
- Service Public Entreprendre, [fiche F37351](https://entreprendre.service-public.gouv.fr/vosdroits/F37351) : mentions d'un site d'entrepreneur individuel (nom avec « EI », adresse, e-mail, téléphone, numéro d'immatriculation, hébergeur, directeur de la publication), LCEN art. 1-1 et 1-2.
- ADR-003 (durée), ADR-004 (envoi scellé, 30 jours).

## 8. Hors périmètre et points ouverts

- Valeurs de `LEGAL` : renseignées après l'immatriculation, dans une PR à part, relue avant la publication.
- Téléphone de l'hébergeur : absent des pages officielles de GitHub (§2).
- Autre page publiée : `charte-graphique.html` (arrivée après ce plan) ne porte pas encore les mentions légales ; à traiter avec elle.
- Base légale : piste art. 6.1.b, à confirmer ; à revoir avec l'ADR-003 si un contrat est signé.
- Statut de l'activité, CGV, tarifs : hors de ce dépôt.
- En-têtes HTTP (`frame-ancestors`, journaux de l'hébergeur) : plan de déploiement o2switch.
