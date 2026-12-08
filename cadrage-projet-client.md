# Canevas de cadrage projet client

> Version 2 du 2026-12-07.
> Base de cadrage projet client : canevas réutilisable, deux temps distincts.
> Règle d'or : tout ce qui n'est pas écrit n'existe pas.

---

## Mode d'emploi du canevas

- Ce canevas est la seule spec de l'outil. Pour chaque question, il donne le libellé interne (entretien), le libellé client (`?mode=client`) et un exemple. Colonne *id* : identifiant du champ dans le code actuel ; « nouveau » si le champ n'existe pas encore.
- La version client montre les sections 1 à 7. Les sections 8 et 9, la liste des inconnues et les notes de décision sont internes (la liste des inconnues figure aussi dans l'export client).
- Les exemples sont génériques ; ils ne décrivent aucun client réel. Les exemples propres à un métier iront dans des modèles par type de projet (v3).

## Règles communes à toutes les réponses

*Pourquoi : distinguer « pas encore demandé » de « le client ne sait pas » évite de prendre un oubli pour une réponse.*

| État | Sens | Export Markdown | JSON |
|------|------|-----------------|------|
| **Répondu** | Le texte saisi fait foi | Le texte | état `répondu` + valeur |
| **Je ne sais pas / à confirmer** | La question a été posée, la réponse manque | « À confirmer » + ajout à la liste des inconnues | état `à confirmer` + précision éventuelle |
| **Vide** | La question n'a pas encore été abordée | « — » | état `vide` |

- Libellé client de la case : « Je ne sais pas encore ».
- Une réponse « à confirmer » peut porter une précision (*ex : « à vérifier auprès du comptable »*).
- Quand un champ propose un exemple, le bouton **« Reprendre l'exemple »** copie le texte de l'exemple dans la réponse, que l'on peut ensuite modifier. Une réponse du type « comme l'exemple » sans copie n'est pas une réponse.

---

## PARTIE 1 — RECUEIL DU BESOIN

### 1. Contexte client · *client : « 1. Vous »*

*Pourquoi : savoir à qui l'on parle et comment le recontacter.*

| Libellé interne | Libellé client | id | Exemple |
|-----------------|----------------|----|---------|
| Client (nom ou structure) | Votre nom ou celui de votre structure | client_name | *Atelier Exemple* |
| Interlocuteur principal | Qui sera notre interlocuteur principal ? | contact_name | *Prénom Nom, gérant(e)* |
| Activité / secteur | Votre activité / secteur | activity_sector | *Commerce de proximité* |
| Date du recueil | (interne) | recueil_date | |
| Moyen de contact préféré | Comment préférez-vous être recontacté(e) ? | contact_type, contact_value | *Type au choix : e-mail, téléphone ou autre, puis la valeur* |

**Règle RGPD du champ « moyen de contact »** (RGPD art. 13.2.a : la durée de conservation est indiquée au moment de la collecte)

- Un seul moyen de contact, au choix du client (minimisation).
- Durée de conservation : 3 ans après le dernier contact, puis suppression (décision D6 du plan global, 2026-12-08).
- Mention affichée sous le champ : « Vos réponses et votre moyen de contact servent uniquement à préparer ce projet. Ils sont conservés 3 ans après notre dernier échange, puis supprimés. »

---

### 2. Situation actuelle · *client : « 2. Comment ça se passe aujourd'hui ? »*

*Pourquoi : comprendre l'existant révèle le vrai besoin.*

| Libellé interne | Libellé client | id | Exemple |
|-----------------|----------------|----|---------|
| Comment gère-t-il aujourd'hui ? | Comment gérez-vous ça aujourd'hui ? | current_management | *Demandes reçues par téléphone et par e-mail, suivi sur un carnet* |
| Quels outils déjà ? | Utilisez-vous déjà des outils ? | existing_tools | *Agenda en ligne, tableur, ou rien* |
| Quel volume ? | Quel volume représente votre activité ? | volume | *Une dizaine de demandes par semaine, plus en été* |
| Présence en ligne existante ? | Avez-vous déjà une présence en ligne ? | online_presence | *Une page sur un réseau social, pas de site* |

---

### 3. Problèmes & objectifs · *client : « 3. Ce que vous attendez »*

*Pourquoi : la demande cache un besoin, on cible le besoin.*

| Libellé interne | Libellé client | id | Exemple |
|-----------------|----------------|----|---------|
| Qu'est-ce qui frustre ? | Qu'est-ce qui vous prend du temps ou vous agace aujourd'hui ? | frustrations | *Répondre dix fois aux mêmes questions, les relances à la main* |
| Que se passe-t-il si rien ne change ? | Si rien ne change, qu'est-ce que ça donne dans 1 an ? | status_quo | *Je perds du temps et des demandes* |
| À quoi ressemble le succès ? | Pour vous, à quoi ressemblerait une réussite ? | success | *Je ne réponds plus aux mêmes questions ; les demandes arrivent complètes* |
| Priorité n°1 ? | Si on ne devait faire qu'une seule chose en premier, ce serait quoi ? | priority_1 | *Recevoir les demandes en ligne* |

---

### 4. Utilisateurs & parcours · *client : « 4. Qui va utiliser ça, et comment ? »*

*Pourquoi : structure le futur découpage fonctionnel.*

| Libellé interne | Libellé client | id | Exemple |
|-----------------|----------------|----|---------|
| Qui sont les utilisateurs ? | Qui utilisera ce projet ? | users | *Visiteurs qui s'informent, clients qui font une demande, moi qui traite* |
| Parcours réussi, étape par étape | Racontez-nous le déroulement idéal, étape par étape | booking_flow | *1. Le visiteur consulte l'offre → 2. il remplit une demande → 3. il reçoit un accusé de réception → 4. je suis prévenu(e) et je réponds* (bouton « Reprendre l'exemple ») |
| Cas particuliers ? | Y a-t-il des cas particuliers à prévoir ? | special_cases | *Annulation, demande incomplète, paiement partiel* |
| Documents à remettre aux utilisateurs ? | Faut-il remettre des documents ou informations à vos clients ? | user_documents | *Notice, conditions, plan d'accès* |

---

## PARTIE 2 — CADRAGE DU PÉRIMÈTRE

### 5. Périmètre (MoSCoW) · *client : « 5. Ce qui est important pour vous »*

*Pourquoi : transforme une liste de souhaits en périmètre tenable ; le Won't protège autant que le Must. La raison et la source permettent de défendre chaque priorité.*

| Besoin | Type | Priorité | Pourquoi | Source | Précision |
|--------|------|----------|----------|--------|-----------|
| *ex : Consulter l'offre en ligne* | Fonctionnalité | Must | *Sans elle, le site n'a pas d'objet* | Entretien | *§3 priorité n°1* |
| *ex : Formulaire de demande* | Fonctionnalité | Must | *Remplace les appels* | Entretien | *§3 frustrations* |
| *ex : Paiement en ligne* | Fonctionnalité | Should | *Utile, mais un virement suffit au départ* | Déduction du prestataire | |
| *ex : Rédaction des textes* | Service | Could | *Le client peut fournir ses textes* | Entretien | *§7* |
| *ex : Application mobile* | Fonctionnalité | Won't | *Hors budget, phase 2* | Décision commune | *AAAA-MM-JJ* |

- **Type** : *Fonctionnalité* (ce que le produit fait) ou *Service* (ce que quelqu'un fait pour le client : rédaction, formation, suivi). Un seul tableau dans les données ; **à l'export, les lignes « Service » sont regroupées dans une liste « Services demandés », placée avec la section 7**, car un service se chiffre et se contractualise à part.
- **Priorité** : Must / Should / Could / Won't ; libellés client : Indispensable / Important / Bonus / Pas maintenant. Aucune priorité par défaut : une ligne sans priorité est « à confirmer ».
- **Pourquoi** : une phrase, ou « à confirmer ».
- **Source** : liste fermée (Entretien, Document fourni, Déduction du prestataire, Décision commune) + précision libre (date, section, nom du document).
- Version client : colonnes Besoin, Type (« Une fonctionnalité du site » / « Un service de votre prestataire ») et Importance ; Pourquoi et Source se remplissent en entretien.
- Une ligne dont le besoin est vide n'est pas exportée.
- Compteur affiché : nombre de Must / Should / Could / Won't / à confirmer.
- Avant de valider : relire les sections 2 à 4 et reporter ici tout besoin cité en texte libre.

---

### 6. Contraintes & exigences non-fonctionnelles · *client : « 6. Vos contraintes »*

*Pourquoi : choix techniques structurants et obligations légales.*

**Budget** · *client : « Quel budget envisagez-vous ? »*

| Poste | Minimum | Maximum | HT / TTC | Exemple |
|-------|---------|---------|----------|---------|
| Mise en place (une fois) | | | ☐ HT ☐ TTC | *600 à 900 € pour la création* |
| Récurrent (préciser : par mois / par an) | | | ☐ HT ☐ TTC | *15 à 30 € par mois* |

- Texte libre optionnel, si le client n'a pas de repère ou propose des variantes *(ex : « moins à la création si le mensuel est plus élevé »)*.
- Ce que le budget couvre ou non *(hébergement, domaine, services tiers, maintenance)*.
- Un budget de cadrage est une indication, pas un devis.

**Échéance** · *client : « Avez-vous une échéance en tête ? »* (id deadline_constraint)

| Libellé interne | Libellé client | Exemple |
|-----------------|----------------|---------|
| Date souhaitée | Pour quand aimeriez-vous que ce soit prêt ? | *Avant la fin du trimestre* |
| Pourquoi cette date | Pourquoi cette date ? | *Début de la période d'activité, salon professionnel, fin d'un contrat existant* |
| Date limite d'intérêt | Après quelle date le projet n'aurait-il plus d'intérêt ? | *Aucune* |

**Autres contraintes**

| Libellé interne | Libellé client | id | Exemple |
|-----------------|----------------|----|---------|
| Paiement : en ligne / hors ligne / les deux, acompte | Comment vos clients paieront-ils ? | payment | *Virement, acompte de 30 %* |
| Légal / RGPD : données personnelles, mentions légales, CGV/CGU, obligations propres à l'activité (déclarations, numéros, taxes, assurances) | Avez-vous des obligations légales connues ? | legal_rgpd | *Je ne sais pas encore* |
| Volumétrie / performance : pics, période de l'année | À quels pics d'activité faut-il s'attendre ? | volume_perf | *Plus de visites au printemps* |

---

### 7. Après la mise en ligne : qui fait quoi · *client : « 7. Après la mise en ligne »*

*Pourquoi : « je ne veux rien gérer » est un besoin ; il se traduit en tâches attribuées, et chaque tâche non prise par le client devient un service à chiffrer. Remplace l'ancien champ « Maintenance » (id maintenance).*

| Tâche | Client | Prestataire | Tiers | À confirmer |
|-------|--------|-------------|-------|-------------|
| Répondre aux utilisateurs (questions, demandes) | ☐ | ☐ | ☐ | ☐ |
| Mettre à jour le contenu (textes, photos, tarifs) | ☐ | ☐ | ☐ | ☐ |
| Communication, publicité, réseaux sociaux | ☐ | ☐ | ☐ | ☐ |
| Mises à jour techniques et sécurité | ☐ | ☐ | ☐ | ☐ |
| Sauvegardes et renouvellements (domaine, hébergement) | ☐ | ☐ | ☐ | ☐ |
| Formation et accompagnement au démarrage | ☐ | ☐ | ☐ | ☐ |

- Libellé client du tableau : « Une fois le site en ligne, qui s'occupe de quoi ? »
- Autre tâche citée par le client : ____ · *client : « Autre chose à prévoir ? »*
- Ce que le client veut pouvoir faire seul : ____ · *client : « Qu'aimeriez-vous pouvoir faire vous-même ? »*
- **Services demandés** : à l'export, liste des lignes « Service » du §5.

---

### 8. Livrables & jalons (interne)

*Pourquoi : étapes livrables testables, qui jalonnent ce qui est démontrable.*

| Jalon | Contenu livré | Échéance | Validé |
|-------|---------------|----------|--------|
| Cadrage | Ce document validé | | ☐ |
| Maquettes / Specs | Wireframes et cahier des charges | | ☐ |
| MVP | Besoins Must livrés | | ☐ |
| Version livrable | Must + Should livrés | | ☐ |
| Phase 2 | Could / Won't reportés | | ☐ |

---

### 9. Validation (interne)

*Pourquoi : un accord écrit te couvre.*

- Périmètre validé le ____
- Mode : ☐ signature ☐ mail de confirmation
- Inconnues restantes au moment de la validation : reprises de la liste des inconnues, avec qui les lève et quand
- Toute demande hors périmètre = avenant / phase ultérieure

---

## Liste des inconnues

*Générée à l'export à partir des réponses « à confirmer ». Présente dans l'export client et interne.*

| Section | Question | Précision | Qui la lève | Pour quand |
|---------|----------|-----------|-------------|------------|
| | | | | |

---

## Notes de décision (interne)

*Exclu de l'export client. Une entrée par choix structurant du projet client, au format fixe.*

| Date | Décision | Raison | Source | À revoir si |
|------|----------|--------|--------|-------------|
| *AAAA-MM-JJ* | *ex : Pas de paiement en ligne en MVP* | *Budget de mise en place limité* | *§6 Budget, entretien du AAAA-MM-JJ* | *Le volume dépasse N demandes par mois* |

- **Raison** : preuve ou source ; sinon « inconnu ».
- Dernière sauvegarde : date et heure affichées par l'outil.

---

## Conservation des données

Cadrages (fichiers et exports) et moyen de contact : conservés en local, hors dépôt, 3 ans après le dernier contact avec le client, puis supprimés. Source : décision D6 du plan global (`docs/plans/plan-global-cadrage-client.md`), tranchée le 2026-12-08.
