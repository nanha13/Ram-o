import type { Station } from './types';

/*
  STATIONS ET ASCENSEURS (noms et positions réels, états entièrement fictifs).
*/
export const stations: Station[] = [
  {
    id: 'denfert',
    nom: 'Denfert-Rochereau',
    lignes: ['m4', 'm6', 'rerb'],
    miseAJour: '08:02',
    position: [48.8339, 2.3324],
    ascenseurs: [
      { id: 'denfert-1', nom: 'Rue → salle des billets', etat: 'ok', detail: 'Fonctionne' },
      {
        id: 'denfert-2',
        nom: 'Quai ligne 4, direction Porte de Clignancourt',
        etat: 'perturbe',
        detail: 'Hors service depuis 07:40',
      },
      {
        id: 'denfert-3',
        nom: 'Quai RER B, direction Paris',
        etat: 'incertain',
        detail: 'Information non confirmée depuis 07:15',
      },
    ],
  },
  {
    id: 'montparnasse',
    nom: 'Montparnasse-Bienvenüe',
    lignes: ['m4', 'm6'],
    miseAJour: '07:55',
    position: [48.8421, 2.3219],
    ascenseurs: [
      { id: 'mtp-1', nom: 'Rue → couloir de correspondance', etat: 'ok', detail: 'Fonctionne' },
      { id: 'mtp-2', nom: 'Quai ligne 6, direction Nation', etat: 'perturbe', detail: 'En maintenance jusqu’à 12:00' },
    ],
  },
  {
    id: 'chatelet',
    nom: 'Châtelet',
    lignes: ['m1', 'm4'],
    miseAJour: '08:10',
    position: [48.8584, 2.3474],
    ascenseurs: [{ id: 'cht-1', nom: 'Quai ligne 1, direction La Défense', etat: 'ok', detail: 'Remis en service à 08:10' }],
  },
  {
    id: 'gare-du-nord',
    nom: 'Gare du Nord',
    lignes: ['rerb', 'm4', 'b38'],
    miseAJour: '08:06',
    position: [48.8809, 2.3553],
    ascenseurs: [{ id: 'gdn-1', nom: 'Quai RER B → sortie rue de Dunkerque', etat: 'ok', detail: 'Fonctionne' }],
  },
  {
    id: 'strasbourg-sd',
    nom: 'Strasbourg-Saint-Denis',
    lignes: ['m4', 'b38'],
    miseAJour: '08:04',
    position: [48.8696, 2.3540],
    ascenseurs: [{ id: 'ssd-1', nom: 'Quai ligne 4 → sortie boulevard de Strasbourg', etat: 'ok', detail: 'Fonctionne' }],
  },
];

/** Station la plus proche de l'utilisateur de démonstration. */
export const stationProcheId = 'denfert';
export const distanceStationProche = '4 min à pied';

export function trouverStation(id: string): Station | undefined {
  return stations.find((station) => station.id === id);
}
