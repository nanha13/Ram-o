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
- **Ce n'est pas une démo** : l'appli doit fonctionner de A à Z et être présentée au jury **sur iPhone,
  comme une vraie application**, sans App Store → appli web **installable** (mise en ligne, puis
  « Sur l'écran d'accueil » dans Safari, plein écran). Tous les boutons doivent marcher.
- L'équipe envoie les maquettes des écrans : **les reproduire, ne pas improviser un écran** ; demander si
  un écran n'a pas de maquette.
- Application web **mobile d'abord** (largeur de référence 390 px), qui reste propre sur ordinateur
  (contenu centré, largeur max ~480 px).
- **React + Vite + TypeScript**, **CSS simple** (variables CSS, pas de Tailwind ni autre framework CSS).
- **Pas de serveur.** Les perturbations, ascenseurs et horaires sont préparés à l'avance dans `src/data/`
  (noms et positions des lignes et stations réels ; états, horaires et durées inventés).
  Le profil de l'utilisateur (nom, e-mail, photo) et ses réglages sont **gardés dans le téléphone**.
- **Carte interactive** : bibliothèque **Leaflet** (`react-leaflet` 4) avec le fond **OpenStreetMap**
  (gratuit, source citée en bas de la carte ; il faut Internet). Composant : `src/components/CarteTrajet.tsx`,
  affiché dans Trajets (pleine largeur) et dans le détail d'un trajet. Tracés : champ `trace` des étapes.
- **Pas de badge « Démo »** (retiré à la demande de l'équipe) ; la mention « exemples préparés pour la
  présentation » est dans Profil → Confidentialité.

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
  - Profil : reproduit la photo de l'équipe, **sans** le logo ni « RAMÉO » en haut ; l'avatar affiche la photo choisie
    sur le téléphone ou, à défaut, l'initiale dans un rond orange ;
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
- `npm run build` : vérifier que tout compile (et fabriquer la version mise en ligne, dans `dist/`)
- `npx vite preview` : essayer en local la version finale (hors ligne compris), sur http://localhost:4173

## Avancement
- Sprint 1 (fait) : structure + barre à 5 onglets, Accueil, Alertes (liste filtrable + détail).
  Trajets et Profil affichaient « Bientôt disponible ».
- Sprint 2 (fait) : Trajets — recherche départ/arrivée, 4 itinéraires fictifs (Denfert → Strasbourg-Saint-Denis),
  interrupteur « Sans escalier » (masque les trajets impossibles et dit pourquoi), détail des étapes avec
  l'état des ascenseurs, lien depuis une alerte (`/trajets?alerte=a1`). Données : `src/data/itineraires.ts`.
- Sprint 2 bis (fait) : design aligné sur la maquette, retrait de l'Entraide (barre à 4 onglets).
- Sprint 3 (fait) : Profil — lignes favorites modifiables (étoile, « Ajouter une ligne favorite »),
  « Me notifier » par ligne, réglages d'affichage (texte plus grand, contraste renforcé, réduire les animations).
  Cloche sur l'Accueil (point orange = nouvelles) → « Exemples de notifications » en bas des Alertes
  (notifications **simulées**, pas de vraies notifications du téléphone).
  Préférences partagées par `src/preferences/Preferences.tsx` (contexte React) et mémorisées dans le
  navigateur (localStorage, clé `rameo-preferences`). Notifications : `src/data/notifications.ts`.
- Profil refait d'après la photo : carte profil (photo ou initiale, nom, e-mail, « Modifier »),
  Mes trajets (profil de voyage « J'évite les escaliers » → filtre Accessible des Trajets, favoris,
  notifications avec jours L…D), Mon activité (mes signalements), Application (affichage, confidentialité
  avec « Effacer mes données »). Sous-écrans : `src/pages/ProfilSousEcrans.tsx`.
- Sprint 4 (fait) : Signalements. Bouton « Signaler un problème » sur l'Accueil → formulaire `/signaler`
  (reproduit la maquette : jusqu'à 3 photos, station + description obligatoires, compteur 250, « Publier »).
  Suivi dans Profil → Mes signalements (liste + détail avec frise Envoyé → Pris en charge → Résolu).
  Pas de serveur : le suivi avance tout seul (pris en charge après 1 min, résolu après 5 min).
  Un signalement d'exemple est présent au départ. Données : `src/data/signalements.ts`,
  mémoire : `src/preferences/Signalements.tsx` (localStorage, clé `rameo-signalements`).
- Appli installable (fait) : `vite-plugin-pwa` dans `vite.config.ts` (manifeste « RAMÉO », plein écran,
  service worker hors ligne + cache des polices et des morceaux de carte vus), icônes `public/apple-touch-icon.png`,
  `icone-192.png`, `icone-512.png` (fond orange opaque), balises iPhone dans `index.html`.
  Mise en ligne sur **Vercel** relié au dépôt GitHub : chaque `git push` met l'appli à jour ;
  `vercel.json` renvoie toutes les adresses vers `index.html`. Sur iPhone : Safari → Partager →
  « Sur l'écran d'accueil ».
