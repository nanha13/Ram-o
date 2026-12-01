import { alertes } from './alertes';
import { trouverStation } from './stations';
import { trajetDuMatin } from './trajets';
import type { Alerte, Etat, Itineraire } from './types';

/*
  ITINÉRAIRES DE DÉMONSTRATION : Denfert-Rochereau → Strasbourg-Saint-Denis.
  Les lignes et les stations sont réelles ; durées, arrêts et états des ascenseurs sont inventés.

  Ce fichier contient :
  1. les données (4 itinéraires) ;
  2. de petites fonctions de calcul (durée, retard, accessibilité…) utilisées par les écrans.
*/

export const itineraires: Itineraire[] = [
  {
    id: 'i1',
    nom: 'Votre trajet habituel',
    departId: 'denfert',
    arriveeId: 'strasbourg-sd',
    habituel: true,
    etapes: [
      { type: 'marche', texte: 'Rejoindre le quai de la ligne 4', duree: 2 },
      {
        type: 'transport',
        ligneId: 'm4',
        de: 'Denfert-Rochereau',
        vers: 'Strasbourg-Saint-Denis',
        direction: 'Porte de Clignancourt',
        arrets: 14,
        duree: 16,
        acces: [
          { type: 'ascenseur', stationId: 'denfert', ascenseurId: 'denfert-1' },
          { type: 'ascenseur', stationId: 'denfert', ascenseurId: 'denfert-2' },
          { type: 'ascenseur', stationId: 'strasbourg-sd', ascenseurId: 'ssd-1' },
        ],
      },
    ],
  },
  {
    id: 'i2',
    nom: 'RER B puis à pied',
    departId: 'denfert',
    arriveeId: 'strasbourg-sd',
    etapes: [
      { type: 'marche', texte: 'Rejoindre le quai du RER B', duree: 2 },
      {
        type: 'transport',
        ligneId: 'rerb',
        de: 'Denfert-Rochereau',
        vers: 'Châtelet – Les Halles',
        direction: 'Paris (Aéroport Charles-de-Gaulle)',
        arrets: 4,
        duree: 8,
        acces: [
          { type: 'ascenseur', stationId: 'denfert', ascenseurId: 'denfert-1' },
          { type: 'ascenseur', stationId: 'denfert', ascenseurId: 'denfert-3' },
        ],
      },
      {
        type: 'marche',
        texte: 'Sortir de la gare et marcher par la rue Saint-Denis',
        duree: 14,
        acces: [{ type: 'escalier', lieu: 'la sortie de Châtelet – Les Halles' }],
      },
    ],
  },
  {
    id: 'i3',
    nom: 'RER B puis bus 38',
    departId: 'denfert',
    arriveeId: 'strasbourg-sd',
    etapes: [
      { type: 'marche', texte: 'Rejoindre le quai du RER B', duree: 2 },
      {
        type: 'transport',
        ligneId: 'rerb',
        de: 'Denfert-Rochereau',
        vers: 'Gare du Nord',
        direction: 'Paris (Aéroport Charles-de-Gaulle)',
        arrets: 5,
        duree: 11,
        acces: [
          { type: 'ascenseur', stationId: 'denfert', ascenseurId: 'denfert-1' },
          { type: 'ascenseur', stationId: 'denfert', ascenseurId: 'denfert-3' },
          { type: 'ascenseur', stationId: 'gare-du-nord', ascenseurId: 'gdn-1' },
        ],
      },
      { type: 'marche', texte: 'Rejoindre l’arrêt du bus 38, rue de Dunkerque', duree: 4 },
      {
        type: 'transport',
        ligneId: 'b38',
        de: 'Gare du Nord',
        vers: 'Strasbourg-Saint-Denis',
        direction: 'Porte d’Orléans',
        arrets: 3,
        duree: 8,
        acces: [{ type: 'plain-pied', texte: 'Bus avec rampe d’accès, arrêts de plain-pied' }],
      },
    ],
  },
  {
    id: 'i4',
    nom: 'Bus 38 direct',
    departId: 'denfert',
    arriveeId: 'strasbourg-sd',
    etapes: [
      { type: 'marche', texte: 'Rejoindre l’arrêt du bus 38, place Denfert-Rochereau', duree: 3 },
      {
        type: 'transport',
        ligneId: 'b38',
        de: 'Denfert-Rochereau',
        vers: 'Strasbourg-Saint-Denis',
        direction: 'Gare du Nord',
        arrets: 14,
        duree: 30,
        acces: [{ type: 'plain-pied', texte: 'Bus avec rampe d’accès, arrêts de plain-pied' }],
      },
      { type: 'marche', texte: 'Rejoindre la sortie, boulevard de Strasbourg', duree: 2 },
    ],
  },
];

/** Heure de départ utilisée pour la démonstration (celle du trajet du matin). */
export const heureDepartDemo = trajetDuMatin.heureDepart;

export function trouverItineraire(id: string): Itineraire | undefined {
  return itineraires.find((it) => it.id === id);
}

/** Itinéraires disponibles entre deux stations (seul Denfert → Strasbourg existe dans la démo). */
export function rechercherItineraires(departId: string, arriveeId: string): Itineraire[] {
  return itineraires.filter((it) => it.departId === departId && it.arriveeId === arriveeId);
}

/* ---------- Petits calculs ---------- */

/** Lignes empruntées, dans l'ordre (ex. ['rerb', 'b38']). */
export function lignesDeLItineraire(it: Itineraire): string[] {
  return it.etapes.flatMap((etape) => (etape.type === 'transport' ? [etape.ligneId] : []));
}

/** Nombre de changements = nombre de lignes - 1. */
export function nombreChangements(it: Itineraire): number {
  return Math.max(0, lignesDeLItineraire(it).length - 1);
}

/** Minutes de marche au total. */
export function minutesDeMarche(it: Itineraire): number {
  return it.etapes.filter((e) => e.type === 'marche').reduce((total, e) => total + e.duree, 0);
}

/**
  Est-ce que cette alerte touche cet itinéraire ?
  - alerte de trafic : l'itinéraire emprunte une des lignes concernées ;
  - alerte d'ascenseur : l'itinéraire utilise un ascenseur de cette station, sur cette ligne.
*/
export function estTouchePar(it: Itineraire, alerte: Alerte): boolean {
  return it.etapes.some((etape) => {
    if (etape.type !== 'transport' || !alerte.lignes.includes(etape.ligneId)) return false;
    if (alerte.type !== 'ascenseur') return true;
    return (etape.acces ?? []).some((a) => a.type === 'ascenseur' && a.stationId === alerte.stationId);
  });
}

/** Alertes en cours (pas « remis en service ») qui touchent l'itinéraire. */
export function alertesDeLItineraire(it: Itineraire): Alerte[] {
  return alertes.filter((alerte) => alerte.etat !== 'ok' && estTouchePar(it, alerte));
}

/** La plus grave des alertes de TRAFIC (on laisse les ascenseurs de côté ici). */
export function alerteTrafic(it: Itineraire): Alerte | undefined {
  const priorite = { perturbe: 0, incertain: 1, ok: 2 };
  return alertesDeLItineraire(it)
    .filter((alerte) => alerte.type !== 'ascenseur')
    .sort((a, b) => priorite[a.etat] - priorite[b.etat])[0];
}

/** Retard estimé, en minutes (le plus grand des retards annoncés). */
export function retardEstime(it: Itineraire): number {
  const retards = alertesDeLItineraire(it).map((alerte) => alerte.retardMinutes ?? 0);
  return Math.max(0, ...retards);
}

/** Durée totale, retard compris. */
export function dureeTotale(it: Itineraire): number {
  const duree = it.etapes.reduce((total, etape) => total + etape.duree, 0);
  return duree + retardEstime(it);
}

/** Ajoute des minutes à une heure : ajouterMinutes('08:20', 28) → '08:48'. */
export function ajouterMinutes(heure: string, minutes: number): string {
  const [h, m] = heure.split(':').map(Number);
  const total = (h * 60 + m + minutes) % (24 * 60);
  const deuxChiffres = (n: number) => String(n).padStart(2, '0');
  return `${deuxChiffres(Math.floor(total / 60))}:${deuxChiffres(total % 60)}`;
}

/* ---------- Accessibilité : peut-on faire ce trajet sans escalier ? ---------- */

export interface BilanAcces {
  possible: boolean;          // faisable sans escalier ?
  etat: Etat | 'neutre';      // couleur de l'étiquette (neutre = escaliers, ce n'est pas une panne)
  texte: string;              // texte de l'étiquette
  raisons: string[];          // explications, ex. « Ascenseur hors service à Denfert-Rochereau »
}

export function bilanAcces(it: Itineraire): BilanAcces {
  const escaliers: string[] = [];
  const horsService: string[] = [];
  const aConfirmer: string[] = [];

  for (const etape of it.etapes) {
    for (const acces of etape.acces ?? []) {
      if (acces.type === 'escalier') {
        escaliers.push(`Escaliers à ${acces.lieu}`);
      } else if (acces.type === 'ascenseur') {
        const station = trouverStation(acces.stationId);
        const ascenseur = station?.ascenseurs.find((a) => a.id === acces.ascenseurId);
        if (!station || !ascenseur) continue;
        if (ascenseur.etat === 'perturbe') horsService.push(`Ascenseur hors service à ${station.nom}`);
        if (ascenseur.etat === 'incertain') aConfirmer.push(`Ascenseur à confirmer à ${station.nom}`);
      }
    }
  }

  // « new Set » retire les doublons (ex. deux ascenseurs en panne dans la même station).
  const sansDoublon = (liste: string[]) => [...new Set(liste)];

  if (horsService.length > 0) {
    return {
      possible: false,
      etat: 'perturbe',
      texte: 'Ascenseur hors service',
      raisons: sansDoublon([...horsService, ...escaliers]),
    };
  }
  if (escaliers.length > 0) {
    return { possible: false, etat: 'neutre', texte: 'Avec escaliers', raisons: sansDoublon(escaliers) };
  }
  if (aConfirmer.length > 0) {
    return { possible: true, etat: 'incertain', texte: 'Ascenseur à confirmer', raisons: sansDoublon(aConfirmer) };
  }
  return { possible: true, etat: 'ok', texte: 'Sans escalier', raisons: [] };
}
