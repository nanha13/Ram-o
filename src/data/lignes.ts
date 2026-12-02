import type { Ligne } from './types';

/*
  LIGNES (noms réels, états fictifs).
  Les couleurs de texte ont été choisies pour garder un contraste d'au moins 4,5:1.
*/
export const lignes: Ligne[] = [
  { id: 'm1', mode: 'metro', numero: '1', nom: 'Métro ligne 1', couleur: '#FFCD00', couleurTexte: '#1F1F1F' },
  { id: 'm4', mode: 'metro', numero: '4', nom: 'Métro ligne 4', couleur: '#BE418D', couleurTexte: '#FFFFFF' },
  { id: 'm6', mode: 'metro', numero: '6', nom: 'Métro ligne 6', couleur: '#6ECA97', couleurTexte: '#1F1F1F' },
  { id: 'rerb', mode: 'rer', numero: 'B', nom: 'RER B', couleur: '#5291CE', couleurTexte: '#1F1F1F' },
  { id: 'b38', mode: 'bus', numero: '38', nom: 'Bus 38', couleur: '#1F1F1F', couleurTexte: '#FFFFFF' },
];

/** Lignes favorites au premier lancement (ensuite, l'utilisateur les change dans le Profil). */
export const favorisParDefaut: string[] = ['m4', 'm6', 'rerb'];

/** Lignes pour lesquelles « Me notifier » est activé au départ. */
export const notificationsParDefaut: string[] = ['m4', 'm6'];

/** Nom court affiché dans les listes, comme sur la maquette : « Ligne 4 », « RER B », « Bus 38 ». */
export function nomCourt(ligneId: string): string {
  const ligne = trouverLigne(ligneId);
  if (!ligne) return '';
  return ligne.mode === 'metro' ? `Ligne ${ligne.numero}` : ligne.nom;
}

/** Retrouve une ligne à partir de son identifiant. */
export function trouverLigne(id: string): Ligne | undefined {
  return lignes.find((ligne) => ligne.id === id);
}
