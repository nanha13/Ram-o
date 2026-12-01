# RAMÉO — Voyager informé, ensemble

Démo d'application de transport (données 100 % fictives).

## Lancer l'application (Mac)

1. Installer **Node.js** (version « LTS ») depuis https://nodejs.org — une seule fois.
2. Ouvrir le **Terminal** dans ce dossier.
3. Installer les dépendances (une seule fois) :
   ```bash
   npm install
   ```
4. Lancer l'application :
   ```bash
   npm run dev
   ```
5. Ouvrir http://localhost:5173 dans le navigateur. `Ctrl + C` dans le Terminal pour arrêter.

## Voir l'application sur un téléphone

Le téléphone doit être sur **le même Wi-Fi** que l'ordinateur.

```bash
npm run telephone
```

Le Terminal affiche une ligne `Network: http://192.168.x.x:5173/` : tapez cette adresse dans le navigateur du téléphone.

## Où sont les choses ?

- `src/data/` : les données inventées (lignes, alertes, stations, trajets)
- `src/components/` : les briques réutilisables (barre d'onglets, étiquettes d'état…)
- `src/pages/` : un fichier par écran
- `src/styles/theme.css` : la charte graphique (couleurs, polices)
