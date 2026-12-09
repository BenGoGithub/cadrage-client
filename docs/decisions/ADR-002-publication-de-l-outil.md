# ADR-002 : L'outil est publié sur un sous-domaine o2switch, depuis main, puis le dépôt passe en privé

- **Date :** 2026-12-07
- **Statut :** acceptée (déploiement non fait : il attend le nom de domaine)
- **Origine :** plan global, D3
- **Contexte :** l'outil est publié par GitHub Pages depuis main (depuis le 2026-12-05), ce qui oblige le dépôt à rester public. Une offre o2switch Cloud est souscrite pour 3 ans.
- **Options envisagées :** garder GitHub Pages ; sous-domaine du futur domaine sur o2switch Cloud.
- **Décision :** déployer main sur `cadrage.<domaine>.fr` (o2switch Cloud, cPanel Git Version Control, clé de déploiement SSH en lecture seule). Une fusion dans actualisation ne publie rien. Le dépôt passe en privé une fois le déploiement vérifié ; GitHub Pages s'arrête alors.
- **Raison :** domaine professionnel, hébergement en France, déjà payé. Un push sur actualisation (staging) ne doit jamais être public. Appliquée dans CLAUDE.md (workflow Git) par d2bbac1.
- **Ce qu'on abandonne :** la gratuité et la simplicité de GitHub Pages ; un geste de déploiement en plus. L'outil et nextcloud-middleware sont sur deux hôtes distincts (o2switch et VPS Scaleway, plan global §2) : l'origine CORS de l'envoi est à régler.
- **À revoir si :** le domaine n'est pas acheté, ou l'offre o2switch n'est pas reconduite.
