# Carte de la page

`cadrage-client.html` contient tout l'outil : style, formulaire et script, sans dépendance. `index.html` et `client.html` n'ont aucune logique (accueil et redirection).

Repère : branche `actualisation`, commit `e124916`.

## Ordre du fichier

1. **`<style>`** : mise en page, thème, styles d'impression (boutons masqués à l'impression).
2. **Formulaire** : une `<section class="card" data-section="N">` par section du canevas (1 à 7, communes aux deux modes), puis les cartes `data-only="internal"` (validation, jalons, liste des inconnues, notes de décision), absentes de la version client.
3. **`<script>`**, découpé par des bandeaux `// ── … ──` :

| Bloc | Entrées principales | Rôle |
|------|---------------------|------|
| Modes | `MODES`, `MODE`, `M`, `applyMode()` | Textes propres à l'outil interne et à la version client (`?mode=client`) ; retire les cartes internes en mode client |
| Constantes du formulaire | `EXAMPLES`, `SIMPLE_FIELDS`, `DATE_FIELDS`, `CHECKBOX_FIELDS`, `MOSCOW_*`, `AFTER_*`, `DEFAULT_JALONS` | Liste des champs et valeurs permises ; une nouvelle question s'ajoute ici et dans le HTML |
| Questions | `decorateQuestion()`, `copyExample()`, `syncUnknown()`, `readStates()` / `writeStates()` | Case « à confirmer » et précision sous chaque question, bouton « Reprendre l'exemple » |
| Inconnues | `collectUnknowns()`, `refreshUnknowns()` | Liste des réponses à confirmer (outil interne) |
| Sauvegarde | `scheduleSave()`, `flushSave()`, `collectData()`, `persistState()`, `restoreState()`, `migrate()`, `applyData()` | Autosave dans le navigateur, reprise des anciennes saisies |
| Contact | `checkContact()` | Un seul moyen de contact, alerte si le type est choisi sans valeur |
| Tableaux | `appendMoscowRow()`, `buildAfterTable()`, `appendJalonRow()`, `appendDecisionRow()` et leurs `read…()` | MoSCoW, « après la mise en ligne », jalons, notes de décision |
| Export Markdown | `buildMarkdown(includeInternalNotes)`, `downloadMarkdown()` | Export client ou complet |
| Dossier JSON | `buildCaseFile()`, `downloadCaseFile()`, `openCaseFile()`, `selectValuesValid()` | Sauvegarde et réouverture du dossier, contrôle des valeurs |
| Notices | `LEGAL`, `HOST`, `renderLegalNotices()`, `openNoticeFromHash()` | Notice sur les données et mentions légales en pied de page ; un champ vide s'affiche « [à compléter] » |
| Envoi scellé | `SUBMIT`, `sealCaseFile()`, `submitCaseFile()`, `sendSealed()` | Chiffrement dans le navigateur puis envoi ; bouton caché tant que `SUBMIT` est vide |
| Aides | `field()`, `val()`, `makeTd()`, `makeInput()`, `makeSelect()`, `mdCell()` | Accès au DOM et construction des cellules |
| En-tête | `setHeaderExpanded()`, `trackHeaderHeight()` | En-tête repliable, hauteur suivie pour que le focus ne passe pas dessous |
| Démarrage | écouteur `DOMContentLoaded` | Branche les boutons, restaure l'état, prépare l'envoi, force la sauvegarde à la fermeture de l'onglet |

## Où modifier quoi

- Un libellé qui diffère selon le mode : table `MODES`.
- Une question : le HTML de sa section, puis la liste de champs concernée, puis `buildMarkdown()`. Le format du dossier change seulement si la clé est nouvelle : voir [../schema-cadrage-v1.md](../schema-cadrage-v1.md).
- L'adresse d'envoi et la clé publique : `SUBMIT` (contrat : [../plans/plan-envoi-cadrage-submit.md](../plans/plan-envoi-cadrage-submit.md)).
- L'identité de l'éditeur et l'hébergeur : `LEGAL` et `HOST`, puis `npm run check:publication` avant de publier (plan : [../plans/plan-mention-donnees-mentions-legales.md](../plans/plan-mention-donnees-mentions-legales.md)).
