# RAMÉO — « Voyager informé, ensemble »

Application mobile (web) pour les transports en commun parisiens : métro, RER, tram, bus.
Elle aide tous les voyageurs à se déplacer sereinement quand un imprévu survient,
avec une attention particulière aux personnes à mobilité réduite (PMR).

## Façon de travailler
- L'équipe débute en code : **expliquer simplement chaque étape, en français**.
- Toujours proposer un plan et **attendre l'accord** avant de coder une nouvelle partie.
- **Ne pas inventer de fonctionnalités** en dehors de la liste ci-dessous sans demander.
- Interface, textes et commentaires du code en français.

## Équipe
- Naouel : écrans et wireframes
- Sami : diaporama
- Abirami : personas
- Baptiste : charte graphique

## Fonctionnalités (liste complète — rien d'autre)
1. Perturbations et retards
2. Lignes favorites et notifications
3. Itinéraires alternatifs, dont trajets sans escalier
4. État des ascenseurs par station
5. Signalements avec photo et suivi
6. Profil et réglages d'affichage

(L'entraide entre voyageurs et la messagerie ont été **retirées** du projet.)

## Choix techniques
- Application web **mobile d'abord** (largeur de référence 390 px), qui reste propre sur ordinateur
  (contenu centré, largeur max ~480 px).
- **React + Vite + TypeScript**, **CSS simple** (variables CSS, pas de Tailwind ni autre framework CSS).
- **Aucune vraie donnée, aucun serveur.** Toutes les données (lignes, perturbations, ascenseurs,
  personnes, messages) sont inventées et rangées dans `src/data/`.
  Les noms de lignes et de stations parisiennes (et leurs positions) peuvent être réels ;
  états, horaires et durées sont fictifs.
- **Carte interactive** : bibliothèque **Leaflet** (`react-leaflet` 4) avec le fond **OpenStreetMap**
  (gratuit, source citée en bas de la carte ; il faut Internet). Composant : `src/components/CarteTrajet.tsx`,
  affiché dans Trajets (pleine largeur) et dans le détail d'un trajet. Tracés : champ `trace` des étapes.
- Chaque écran affiche discrètement un badge **« Démo · données fictives »**.

## Charte graphique (partout)
| Rôle | Couleur |
|---|---|
| Orange marque (décors, icônes — pas pour du texte sur fond clair) | `#F97336` |
| Orange foncé (boutons, liens — contraste suffisant) | `#C2410C` |
| Noir (texte) | `#1F1F1F` |
| Pêche | `#FFDCC6` |
| Crème (fond) | `#FFF6ED` |
| Gris (texte secondaire) | `#6B6B6B` |

- **Couleurs d'état, séparées de la marque** : rouge = perturbation, ambre = information incertaine,
  vert = fonctionne. **Toujours icône + texte, jamais la couleur seule.**
- Polices (Google Fonts) : **Montserrat** pour les titres, **Plus Jakarta Sans** pour le texte.
- Logo : `public/logo.png` (avec un texte alternatif « RAMÉO »).
- Navigation : barre du bas à **4 onglets : Accueil, Trajets, Alertes, Profil**.

## Maquette (référence visuelle)
- `docs/maquette.webp` : à reproduire **à l'identique**. Règles clés :
  - **aucun contour** sur les cartes, pastilles et boutons : seulement des ombres douces (`--ombre`, `--ombre-legere`) ;
  - fond blanc chaud `--fond` ; grande vague orange **uniquement sur l'Accueil** ; **pas d'« Accès rapide »** ;
  - logo + « RAMÉO » seulement sur l'Accueil ; les autres écrans commencent par leur titre ;
  - grandes icônes d'état **pleines** (triangle rouge, horloge ambre, rond vert) à gauche des cartes ;
  - pastilles de retard sans contour (« +10 min », « À l'heure »), étoiles orange des favoris ;
  - écran Trajets = « Itinéraire » de la maquette, mais avec un **en-tête comme les Alertes** (grand titre
    à gauche + sous-titre), puis champs, filtres en pilule, **vraie carte interactive** pleine largeur,
    cartes « Trajet recommandé » / « Alternative accessible ».
- Écarts décidés avec l'équipe :
  - boutons et textes en **orange foncé `#C2410C`** (l'orange vif de la maquette n'a pas assez de contraste) ;
  - onglet **Trajets** (pas « Carte ») ;
  - **pas d'Entraide** ; le logo est `public/logo.png` (celui de la maquette n'est plus à jour) ;
  - la cloche et les exemples de notifications arrivent au sprint 3 (le badge « Démo » est à la place de la cloche) ;
  - les pastilles gardent une petite icône quand aucune grande icône d'état n'est à côté (règle « icône + texte »).

## Accessibilité (obligatoire)
- Contraste du texte **≥ 4,5:1**.
- Zones tactiles **≥ 44 × 44 px**.
- Lecteurs d'écran : labels sur les boutons et icônes seules, `alt` sur les images, HTML sémantique
  (titres, `nav`, `main`, listes), focus clavier visible.
- Respect de la taille de texte du téléphone : tailles en `rem`, jamais de taille fixe en px pour le texte.
- Réglages dans le Profil : **« texte plus grand »**, **« contraste renforcé »**, **« réduire les animations »**
  (et respecter aussi `prefers-reduced-motion` du système).

## Commandes
- `npm install` : installer les dépendances (une seule fois)
- `npm run dev` : lancer l'application en local (http://localhost:5173)
- `npm run telephone` : la rendre accessible depuis un téléphone sur le même Wi-Fi
- `npm run build` : vérifier que tout compile

## Avancement
- Sprint 1 (fait) : structure + barre à 5 onglets, Accueil, Alertes (liste filtrable + détail).
  Trajets et Profil affichaient « Bientôt disponible ».
- Sprint 2 (fait) : Trajets — recherche départ/arrivée, 4 itinéraires fictifs (Denfert → Strasbourg-Saint-Denis),
  interrupteur « Sans escalier » (masque les trajets impossibles et dit pourquoi), détail des étapes avec
  l'état des ascenseurs, lien depuis une alerte (`/trajets?alerte=a1`). Données : `src/data/itineraires.ts`.
- Sprint 2 bis (fait) : design aligné sur la maquette, retrait de l'Entraide (barre à 4 onglets).
- Sprint 3 : Profil — favoris et notifications, réglages d'affichage
  (les classes CSS `texte-grand`, `contraste-renforce`, `animations-reduites` sur <html> sont déjà prêtes).
- Sprint 4 : Signalements avec photo et suivi.
