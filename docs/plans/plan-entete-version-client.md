# Plan — alléger l'en-tête de la version client

Estimé : 1 séance · Réel : — · Liste : project-operating-system · Mis à jour : 2026-12-09 · Statut : plan à valider avant tout code

## TL;DR

Le test de la dictée vocale du 2026-12-09 (téléphone Android, puis PC) a validé la saisie et l'aller-retour du dossier JSON, mais l'en-tête de la version client gêne : le bandeau bleu reste fixé en haut et occupe un tiers de l'écran d'un téléphone, les quatre boutons sont mal rangés et leurs textes sont longs, le rôle de « Ouvrir un dossier » n'est pas clair pour le client, et un moyen de contact choisi sans valeur passe sans alerte.

Ce plan propose quatre changements, tous dans `cadrage-client.html` et tous couverts par des tests écrits d'abord : un bandeau repliable (déplié au chargement), des boutons réordonnés avec des libellés courts, une alerte en ligne pour le moyen de contact incomplet, et une mise en page resserrée sur téléphone. Aucun changement du format du dossier JSON.

## Sommaire

1. Constats mesurés
2. Changements proposés
3. Tests
4. Étapes et commits
5. Points à trancher
6. Hors périmètre

## 1. Constats mesurés

Mesures faites dans Chromium (Playwright) sur `actualisation` = 022b994, version client (`?mode=client`), formulaire vide.

| Écran | Hauteur du bandeau (fixé en haut) | Part de l'écran | Largeur du champ de contact |
|-------|-----------------------------------|-----------------|-----------------------------|
| 360 × 780 (petit Android) | 267 px | 34 % | 110 px |
| 412 × 915 (Android courant) | 267 px | 29 % | 162 px |
| 1280 × 800 (PC) | 169 px | 21 % | 634 px |

Autres constats, à la lecture de la page et de la capture à 360 px :

- **Bouton invisible** : « ⬇ Télécharger mes réponses » a le style `btn-primary`, du même bleu que le bandeau ; sur le bandeau il se lit comme un simple texte, sans cadre.
- **Deux boutons pour « garder mes réponses »** : « Télécharger mes réponses » (Markdown, lisible) et « Enregistrer mon dossier » (JSON, celui qu'il faut envoyer et qu'on peut rouvrir). Le client ne sait pas lequel choisir ; le pied de page demande le second.
- **« Ouvrir un dossier »** : le client ne comprend pas qu'il sert à reprendre un dossier enregistré, sur le même appareil ou sur un autre (retour du test, 12 h 14).
- **« Recommencer »** : action destructive placée au même niveau que les autres, libellé à simplifier (retour du test, 12 h 08).
- **Contact incomplet** : type « E-mail » choisi sans adresse, enregistré sans alerte (constat dans le fichier du test).
- **Libellé du contact** : « Comment préférez-vous être recontacté(e) ? » alors qu'il s'agit d'un premier contact.

## 2. Changements proposés

Le code reste partagé entre les deux modes (règle du dépôt : toute évolution dans `cadrage-client.html`, textes propres à un mode dans `MODES`). Le bandeau repliable et la mise en page profitent aussi à l'outil interne ; seuls les libellés diffèrent.

### 2.1 Bandeau repliable, déplié au départ

- Un bouton de bascule à droite du titre : `▴ Réduire` quand le bandeau est déplié, `▾ Menu` quand il est replié. Attributs `aria-expanded` et `aria-controls` vers la zone repliable.
- Replié, le bandeau ne garde qu'une ligne : le titre, l'heure de la dernière sauvegarde en petit, et la bascule. Le sous-titre et la barre de boutons sont masqués (attribut `hidden` sur un conteneur, pas de CSS seul, pour que les lecteurs d'écran suivent).
- Déplié au chargement, à chaque fois : l'état n'est pas mémorisé (plus simple, et le client voit toujours les boutons en arrivant).
- Le bandeau reste fixé en haut (`position: sticky`) : replié, il ne prend plus qu'environ 60 px.
- Impression : la bascule est masquée comme la barre de boutons (`@media print`).

### 2.2 Boutons réordonnés, libellés allégés

Ordre proposé dans la barre, de gauche à droite : l'action principale, puis les actions secondaires, puis l'effacement, séparé des autres (marge à gauche sur PC, ligne à part sur téléphone).

| Bouton (id inchangé) | Version client aujourd'hui | Version client proposée | Style proposé |
|----------------------|----------------------------|-------------------------|---------------|
| `btn_save_file` | 💾 Enregistrer mon dossier | 💾 Enregistrer | principal (fond blanc, texte bleu) |
| `btn_open_file` | 📂 Ouvrir un dossier | 📂 Reprendre un dossier | secondaire |
| `btn_export` | ⬇ Télécharger mes réponses | 📄 Version lisible | secondaire |
| `btn_reset` | ↺ Recommencer | Tout effacer | discret (texte souligné, sans fond) |

- Nouveau style `btn-header-primary` (fond blanc, texte bleu) pour l'action principale sur le bandeau : corrige le bouton invisible. `btn-primary` reste pour les boutons hors bandeau.
- Une ligne d'aide sous les boutons, dans la zone repliable, version client seulement : « Enregistrez votre dossier pour nous l'envoyer ou le reprendre plus tard, sur ce téléphone ou un autre appareil. » Elle remplace l'explication que les libellés ne portent plus.
- Message de confirmation de l'effacement (`resetConfirm`) : « Recommencer à zéro ? Toutes vos réponses seront effacées. » devient « Tout effacer ? Vos réponses seront supprimées de cet appareil. Pensez à enregistrer votre dossier avant. »
- Outil interne : libellés inchangés, seul l'ordre suit la même logique (sauvegarder, ouvrir, exports, réinitialiser).
- Libellé du contact (version client) : « Comment préférez-vous être recontacté(e) ? » devient « Comment préférez-vous être contacté(e) ? ». Même changement dans le canevas `cadrage-projet-client.md` (ligne « Moyen de contact préféré »), qui est la spec de référence.

### 2.3 Alerte pour un moyen de contact incomplet

- Si un type est choisi et que la valeur est vide, un message s'affiche sous le champ, en ligne : « Indiquez votre adresse e-mail » (ou « votre numéro », « comment vous joindre » selon le type). Inversement, une valeur sans type affiche « Précisez s'il s'agit d'un e-mail, d'un téléphone ou d'autre chose ».
- Le message apparaît quand le client quitte le champ (`blur`) ou change le type, et quand il clique sur « Enregistrer » ; il disparaît dès que le couple est complet. Élément `role="status"`, relié au champ par `aria-describedby`.
- **L'enregistrement n'est jamais bloqué** : perdre un dossier coûte plus cher qu'un contact incomplet. Au clic sur « Enregistrer », le fichier est produit et la page fait défiler jusqu'au message.
- Pas de `alert()` : la dictée sur téléphone supporte mal les boîtes de dialogue, et le message en ligne reste visible.
- Les deux modes ont la vérification ; seuls les textes viennent de `MODES` (vouvoiement côté client, forme courte côté interne).

### 2.4 Mise en page sur téléphone (≤ 640 px)

- Bandeau : marge intérieure réduite (`.75rem 1rem`), titre à `1.05rem`, sous-titre masqué une fois replié.
- Barre de boutons en grille de deux colonnes ; « Tout effacer » sur sa propre ligne, aligné à droite.
- `main` : marge haute `1rem` au lieu de `2rem` ; cartes à `1rem` de marge intérieure au lieu de `1.5rem`.
- Contact : le sélecteur de type passe au-dessus du champ (colonne), le champ retrouve toute la largeur (110 px aujourd'hui à 360 px).
- Carte d'astuce (dictée) : texte inchangé (décision du 2026-12-09), marge intérieure réduite.
- Contrôle : aucune barre de défilement horizontale de la page à 360 px (`scrollWidth` égal à la largeur de l'écran) ; les tableaux gardent leur défilement interne (`.table-wrapper`).

## 3. Tests

Écrits d'abord dans `tests/cadrage.test.mjs` (même outillage : `node:test` et Playwright, données fictives), ils échouent avant le code puis passent après.

1. Le bandeau est déplié au chargement (`aria-expanded="true"`, boutons visibles), se replie puis se déplie au clic, et la bascule a un nom accessible.
2. Replié, le bandeau mesure moins de 80 px de haut à 360 × 780.
3. Version client : les quatre libellés proposés, dans l'ordre proposé ; l'outil interne garde ses libellés.
4. Contact : type « E-mail » sans valeur → message visible après `blur` ; valeur saisie → message masqué ; valeur sans type → message ; au clic sur « Enregistrer » avec un contact incomplet, le fichier est quand même téléchargé.
5. À 360 × 780 : pas de défilement horizontal de la page, champ de contact d'au moins 250 px de large.
6. Les tests existants (aller-retour JSON, fichiers refusés, export Markdown) passent sans changement : les `id` des boutons ne changent pas.

Contrôle manuel ensuite sur le téléphone Android du test (navigateur intégré), puis sur iPhone si possible (non testé le 2026-12-09).

## 4. Étapes et commits

Branche `claude/entete-version-client` depuis `actualisation` à jour, PR vers `actualisation`, sans fusion. Une fusion dans `actualisation` ne déploie rien ; la publication reste le passage `actualisation` → `main`.

1. `test: couvrir le bandeau repliable, les boutons et l'alerte de contact` (tests du §3, en échec).
2. `feat: rendre le bandeau repliable, déplié au chargement`
3. `feat: réordonner les boutons de l'en-tête et alléger leurs libellés` (avec la ligne d'aide et le libellé du contact)
4. `feat: signaler un moyen de contact incomplet sans bloquer l'enregistrement`
5. `style: resserrer la mise en page sur téléphone`
6. `docs: mettre à jour le canevas, le README et le déroulé GT5` (libellés « Reprendre un dossier », « Contacté(e) » ; `docs/plans/gt5-deroule-terrain.md` cite « 💾 Enregistrer mon dossier » dans sa liste de contrôle ; `docs/schema-cadrage-v1.md` cite les anciens libellés).

Documentation et code dans des commits séparés. `npm test` passe avant chaque push.

## 5. Points à trancher

Le reste se tranche par les recommandations ci-dessus. Deux points méritent une confirmation avant le code :

- **« Recontacter » ou « Recommencer »** : les notes du test parlent de simplifier « Recommencer » ; la demande transmise parle de « Recontacter » qui devient « Contacté ». Ce plan fait les deux (libellé du contact et « Tout effacer »). À corriger si une seule des deux lectures est la bonne.
- **Garder « Version lisible » côté client** : recommandé, parce que le client peut vouloir relire ou imprimer ses réponses sans ouvrir un fichier JSON. L'autre option est de retirer ce bouton de la version client pour ne garder que trois boutons ; l'export Markdown resterait dans l'outil interne.

## 6. Hors périmètre

- Vérification du format de l'adresse e-mail ou du numéro (seule l'absence de valeur est signalée).
- Repliage automatique du bandeau au défilement.
- Bouton d'envoi chiffré (plan à part, `docs/plans/plan-envoi-cadrage-submit.md`) : il prendra la place de l'action principale quand il existera ; l'ordre proposé ici lui laisse cette place.
- Accessibilité au-delà de l'en-tête (audit à part).
