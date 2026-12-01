import type { Trajet } from './types';

/*
  TRAJET DU MATIN de l'utilisateur de démonstration (horaires fictifs).
*/
export const trajetDuMatin: Trajet = {
  id: 't1',
  nom: 'Trajet du matin',
  depart: 'Denfert-Rochereau',
  arrivee: 'Strasbourg-Saint-Denis',
  lignes: ['m4'],
  heureDepart: '08:20',
  arriveePrevue: '08:38',
  arriveeEstimee: '08:48',
  alerteId: 'a1',
};
