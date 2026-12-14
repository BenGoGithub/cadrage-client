# Trame de charte graphique

> Modèle générique, réutilisable pour chaque projet client. Copier ce fichier **hors du dépôt** avant de le remplir : une charte remplie contient des données client et ne revient jamais ici.

Version de la trame : 1.0 — 2026-12-14

---

## Mode d'emploi

1. Copier la trame dans le dossier local du client, sous un nom de la forme `charte-graphique-<code client>-v1.md`.
2. Remplir les champs `[À compléter]`. Chaque champ porte une **consigne** (ce qu'on attend) et un **exemple** neutre (à remplacer, jamais à garder).
3. Donner à chaque champ un statut : `À recueillir` (information à demander), `Proposé` (proposition du prestataire), `Validé` (accord écrit du client, avec date).
4. Supprimer une section entière seulement si elle est hors périmètre, et l'indiquer dans la section 8 (« Hors périmètre »).
5. Faire valider la charte complète, puis figer une version (section 8).

Lien avec le cadrage : la charte reprend la cible, le ton et les contraintes déjà notés dans le cadrage du projet ; elle ne les redécide pas.

---

## Fiche d'identité de la charte

| Champ | Consigne | Exemple | Valeur | Statut |
|---|---|---|---|---|
| Code client | Code seul, jamais le nom | `CLI-00` | [À compléter] | |
| Projet | Intitulé court du projet | Site vitrine et réservation | [À compléter] | |
| Version | Version de la charte | v1.0 | [À compléter] | |
| Date | Date de la version | AAAA-MM-JJ | [À compléter] | |
| Rédaction | Rôle, pas de nom | Prestataire | [À compléter] | |
| Validation | Rôle côté client | Responsable de la structure | [À compléter] | |
| Supports concernés | Liste des supports couverts | Site web, réseaux sociaux, documents imprimés | [À compléter] | |

---

## 1. Fondations

Ce que la marque veut dire avant de savoir à quoi elle ressemble. Tout choix des sections suivantes doit pouvoir se justifier par cette section.

| Champ | Consigne | Exemple | Valeur | Statut |
|---|---|---|---|---|
| Nom et dénomination | Nom retenu et critères vérifiés : nom de domaine disponible, recherche de marques antérieures (INPI, même classe), comptes de réseaux sociaux libres, facile à prononcer, à écrire et à retenir | Nom court, domaine .fr libre, aucune marque identique dans la même classe | [À compléter] | |
| Mission | Une phrase : ce que fait la structure et pour qui | Proposer des séjours au calme pour des familles | [À compléter] | |
| Valeurs | 3 à 5 mots, classés | Authenticité, simplicité, accueil | [À compléter] | |
| Cibles | Publics prioritaires, du plus au moins important | Familles, randonneurs, groupes | [À compléter] | |
| Personnalité | 3 adjectifs « est » / 3 adjectifs « n'est pas » | Chaleureux, sobre, local / pas luxueux, pas rustique, pas froid | [À compléter] | |
| Ton rédactionnel | Tutoiement ou vouvoiement, registre, longueur des phrases | Vouvoiement, phrases courtes, vocabulaire simple | [À compléter] | |
| Références aimées | 2 à 3 exemples et ce qui plaît (pas de copie) | Site X : beaucoup de blanc, grandes photos | [À compléter] | |
| Références à éviter | 2 à 3 exemples et ce qui gêne | Site Y : trop chargé, couleurs criardes | [À compléter] | |
| Contraintes existantes | Éléments imposés (label, réseau, logo déjà payé…) | Logo existant à conserver | [À compléter] | |

---

## 2. Logo

| Champ | Consigne | Exemple | Valeur | Statut |
|---|---|---|---|---|
| Origine | Existant, à retoucher ou à créer ; qui en détient les droits | Existant, fichier source vectoriel disponible | [À compléter] | |
| Version principale | Description et fichier de référence | Symbole + nom, horizontal | [À compléter] | |
| Versions secondaires | Verticale, symbole seul, monochrome, négatif | Symbole seul pour favicon et avatar | [À compléter] | |
| Zone de protection | Marge vide minimale autour du logo, exprimée dans une unité du logo | Hauteur de la lettre « x » sur les 4 côtés | [À compléter] | |
| Taille minimale | Écran (px) et impression (mm) sous lesquelles il devient illisible | 120 px de large / 25 mm | [À compléter] | |
| Fonds autorisés | Sur quels fonds utiliser quelle version | Clair : couleur ; foncé : négatif blanc | [À compléter] | |
| Interdits | Ce qu'on ne fait jamais | Déformer, changer les couleurs, ajouter une ombre, pivoter | [À compléter] | |
| Formats livrés | Un format par usage | SVG (web), PNG fond transparent (bureautique), PDF vectoriel (impression), ICO/PNG (favicon) | [À compléter] | |

Point de vigilance : sans fichier source vectoriel (SVG, AI, PDF vectoriel), le logo devra être redessiné. Le vérifier dès le premier échange.

---

## 3. Couleurs

### 3.1 Palette

Une ligne par couleur. La valeur de référence est l'**HEX** pour l'écran ; le CMJN se calcule avec le profil d'impression de l'imprimeur, pas à la main.

| Rôle | Nom | HEX | RGB | CMJN | Pantone (option) | Usage | Statut |
|---|---|---|---|---|---|---|---|
| Principale | Exemple : Bleu nuit | `#1F3A5F` | 31, 58, 95 | à fournir par l'imprimeur | — | Titres, en-tête, boutons | |
| Secondaire | [À compléter] | | | | | | |
| Accent | [À compléter] | | | Utilisé avec parcimonie : appels à l'action | | | |
| Texte | [À compléter] | | | | | Texte courant | |
| Fond | [À compléter] | | | | | Fond de page | |
| Neutres (gris) | [À compléter] | | | | | Bordures, fonds secondaires | |
| Succès / Erreur / Alerte | [À compléter] | | | | | Messages de formulaire uniquement | |

Consignes :

- Répartition indicative à l'écran : environ 60 % fond et neutres, 30 % couleur principale ou secondaire, 10 % accent.
- Chaque couleur porte un rôle. Une couleur sans rôle sort de la palette.
- Le profil CMJN est celui de l'imprimeur retenu (souvent un profil FOGRA pour le couché en Europe) : le noter ici une fois connu.

### 3.2 Contrastes (accessibilité)

Référence : WCAG 2.2, critères 1.4.3 (contraste du texte) et 1.4.11 (contraste des éléments non textuels), niveau AA.

| Seuil AA | Ce qu'il couvre |
|---|---|
| 4,5:1 | Texte courant |
| 3:1 | Grand texte (≥ 24 px, ou ≥ 18,66 px en gras) |
| 3:1 | Bordures de champs, icônes porteuses de sens, indicateur de focus |

Tableau à remplir pour chaque paire réellement utilisée :

| Texte ou élément | Fond | Ratio mesuré | AA texte courant | AA grand texte / UI |
|---|---|---|---|---|
| Exemple : Texte `#1A1A1A` | Fond `#FFFFFF` | 17,4:1 | Oui | Oui |
| [À compléter] | | | | |

Consigne : une paire en échec reste réservée aux usages décoratifs, ou la couleur est ajustée. Une information n'est jamais portée par la couleur seule (critère 1.4.1).

---

## 4. Typographie

| Champ | Consigne | Exemple | Valeur | Statut |
|---|---|---|---|---|
| Police des titres | Nom, graisses retenues | Police sans empattement, 600 et 700 | [À compléter] | |
| Police du texte | Nom, graisses retenues | Même famille, 400 et 600 | [À compléter] | |
| Licence | Licence et usages couverts (web, impression, application) | SIL Open Font License : usage libre | [À compléter] | |
| Hébergement web | Fichiers servis par le site lui-même ou par un service tiers | Auto-hébergée (pas d'appel à un serveur tiers) | [À compléter] | |
| Polices de secours | Pile CSS si la police ne charge pas | `system-ui, -apple-system, "Segoe UI", sans-serif` | [À compléter] | |
| Police bureautique | Équivalent pour les documents du client (traitement de texte) | Police système proche | [À compléter] | |

Échelle typographique (écran) :

| Niveau | Taille | Graisse | Interligne | Exemple d'usage |
|---|---|---|---|---|
| H1 | Exemple : 40 px (2,5 rem) | 700 | 1,2 | Titre de page |
| H2 | [À compléter] | | | |
| H3 | [À compléter] | | | |
| Texte | Exemple : 16 px (1 rem) minimum | 400 | 1,5 | Paragraphes |
| Petit texte | [À compléter] | | | Mentions, légendes |

Consignes : tailles en `rem` pour respecter le réglage du navigateur ; interligne d'au moins 1,5 pour le texte courant ; longueur de ligne autour de 60 à 80 caractères. L'auto-hébergement des polices évite de transmettre l'adresse IP des visiteurs à un tiers.

---

## 5. Images et iconographie

| Champ | Consigne | Exemple | Valeur | Statut |
|---|---|---|---|---|
| Style photo | Lumière, cadrage, présence humaine, traitement | Lumière naturelle, plans larges, peu retouchées | [À compléter] | |
| Sources | Photos du client, banque d'images, photographe | Photos du client + banque libre de droits | [À compléter] | |
| Droits | Pour chaque source : licence, auteur, autorisation des personnes visibles | Licence notée dans le registre des visuels | [À compléter] | |
| Illustrations | Oui / non, style | Non | [À compléter] | |
| Icônes | Bibliothèque, style (trait, plein), épaisseur | Jeu d'icônes au trait, licence libre | [À compléter] | |
| Formats web | Format, poids maximal, dimensions | WebP ou AVIF, < 200 Ko, 1600 px de large max | [À compléter] | |
| Texte alternatif | Qui rédige les textes alternatifs | Le prestataire propose, le client valide | [À compléter] | |
| Interdits | Ce qu'on n'utilise pas | Photos génériques de poignées de main, filtres forts | [À compléter] | |

Registre des visuels (à tenir hors dépôt, avec la charte) : fichier, source, licence, auteur, date, autorisation éventuelle.

---

## 6. Mise en page et composants web

### 6.1 Fondations de mise en page

| Champ | Consigne | Exemple | Valeur | Statut |
|---|---|---|---|---|
| Grille | Colonnes et gouttière | 12 colonnes, gouttière 24 px | [À compléter] | |
| Largeur maximale | Largeur du contenu | 1200 px | [À compléter] | |
| Points de rupture | Largeurs où la mise en page change | 640 / 1024 px | [À compléter] | |
| Échelle d'espacement | Valeurs autorisées pour marges et espacements | Multiples de 8 : 8, 16, 24, 32, 48, 64 | [À compléter] | |
| Arrondis | Rayon des coins | 4 px | [À compléter] | |
| Ombres | Usage et intensité | Une seule ombre légère, cartes uniquement | [À compléter] | |

### 6.2 Composants

Pour chaque composant, décrire les états : normal, survol, focus clavier, actif, désactivé, erreur si pertinent.

| Composant | Consigne | Exemple | Valeur | Statut |
|---|---|---|---|---|
| Bouton principal | Couleurs, texte, taille, états | Fond couleur principale, texte blanc, focus : contour 2 px accent | [À compléter] | |
| Bouton secondaire | Idem | Contour couleur principale, fond transparent | [À compléter] | |
| Liens | Couleur, soulignement, états | Soulignés dans le texte, toujours | [À compléter] | |
| Champs de formulaire | Bordure, libellé, message d'erreur | Libellé visible au-dessus, erreur en texte + icône | [À compléter] | |
| Cartes | Structure, espacements | Image, titre, texte, lien | [À compléter] | |
| Navigation | Desktop et mobile | Menu repliable sous 1024 px | [À compléter] | |
| Pied de page | Contenu obligatoire | Mentions légales, contact, confidentialité | [À compléter] | |

Consignes d'accessibilité (WCAG 2.2 AA) : focus clavier toujours visible (2.4.7) et non masqué (2.4.11) ; cible cliquable d'au moins 24 × 24 px (2.5.8) ; libellé visible pour chaque champ (3.3.2).

### 6.3 Jetons de design (option)

Si le projet a du code : reporter couleurs, polices, tailles et espacements en variables CSS (`--color-primary`, `--space-2`…) ou en fichier de jetons JSON, pour que la charte et le code partagent une seule source.

---

## 7. Déclinaisons

Ne garder que les lignes du périmètre.

| Support | Consigne | Exemple | Valeur | Statut |
|---|---|---|---|---|
| Favicon et icône d'application | Tailles et fichiers | 32 px, 180 px (Apple), 192 et 512 px (manifeste), SVG | [À compléter] | |
| Réseaux sociaux | Avatar, bannière, gabarit de publication, image de partage | Image de partage 1200 × 630 px | [À compléter] | |
| Signature e-mail | Contenu et format | Texte + petit logo, sans image lourde | [À compléter] | |
| Documents bureautiques | Modèles de devis, facture, courrier | Modèle de traitement de texte avec styles | [À compléter] | |
| Impression | Cartes de visite, flyers, affiches : formats, fonds perdus, profil | Format 85 × 55 mm, 3 mm de fond perdu | [À compléter] | |
| Signalétique | Panneaux, enseignes | Hors périmètre | [À compléter] | |

Consigne : vérifier les dimensions des réseaux sociaux à la date du projet, elles changent souvent.

---

## 8. Livrables et gouvernance

### 8.1 Livrables

| Livrable | Format | Livré | Date |
|---|---|---|---|
| Charte graphique (ce document) | PDF + source | [ ] | |
| Logos, toutes versions | SVG, PNG, PDF | [ ] | |
| Palette | Fichier de nuancier ou tableau | [ ] | |
| Polices ou liens de téléchargement | Selon licence | [ ] | |
| Gabarits (réseaux, documents) | Selon les supports retenus | [ ] | |
| Jetons de design (option) | CSS ou JSON | [ ] | |

### 8.2 Gouvernance

| Champ | Consigne | Exemple | Valeur | Statut |
|---|---|---|---|---|
| Responsable de la charte | Rôle côté client qui tranche | Responsable de la structure | [À compléter] | |
| Droits | Qui détient les droits sur les créations ; renvoi au contrat | Voir le contrat, clause de cession | [À compléter] | |
| Évolutions | Qui peut demander une modification, comment | Demande écrite, nouvelle version de la charte | [À compléter] | |
| Versionnage | Règle de numérotation | v1.0 validée ; v1.1 ajustement ; v2.0 refonte | [À compléter] | |
| Hors périmètre | Sections ou supports exclus | Signalétique, vidéo | [À compléter] | |

Point de vigilance : la cession des droits d'auteur sur un logo ou des créations doit être écrite et précise (droits cédés, supports, durée, territoire). La trame ne la rédige pas : elle renvoie au contrat.

### 8.3 Journal des versions

| Version | Date | Changements | Validé par (rôle) |
|---|---|---|---|
| v1.0 | AAAA-MM-JJ | Première version | [À compléter] |

---

## Contrôle avant validation

- [ ] Aucun champ `[À compléter]` restant, ou chaque manque justifié.
- [ ] Tous les exemples de la trame remplacés.
- [ ] Chaque paire texte / fond utilisée passe AA (section 3.2).
- [ ] Licences des polices, images et icônes notées.
- [ ] Fichiers sources du logo en vectoriel disponibles.
- [ ] Hors périmètre écrit.
- [ ] Validation écrite du client, datée, reportée au journal des versions.

## Sources

- WCAG 2.2 (W3C) : <https://www.w3.org/TR/WCAG22/>
- Comprendre le contraste minimal, critère 1.4.3 : <https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html>
- RGAA 4.1 (référentiel français d'accessibilité) : <https://accessibilite.numerique.gouv.fr/>
