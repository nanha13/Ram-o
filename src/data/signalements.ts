import { nomCourt } from './lignes';
import { stations, trouverStation } from './stations';

/*
  SIGNALEMENTS (sprint 4)
  Un voyageur signale un problème (ascenseur, propreté, équipement…) avec photos facultatives.
  Il n'y a pas de serveur : le signalement est gardé dans le téléphone, et son suivi avance tout seul
  avec le temps, pour que la présentation soit vivante :
    Envoyé → Pris en charge (après 1 minute) → Résolu (après 5 minutes).
*/

export interface Signalement {
  id: string;
  stationId: string;
  ligneId: string;
  description: string;
  photos: string[];        // images enregistrées sous forme de texte (0 à 3)
  creeLe: number;          // date de création, en millisecondes
  statutFige?: Statut;     // pour l'exemple : l'état ne bouge pas
}

export type Statut = 'envoye' | 'pris-en-charge' | 'resolu';

export const ETAPES: { statut: Statut; libelle: string; detail: string }[] = [
  { statut: 'envoye', libelle: 'Envoyé', detail: 'Votre signalement a bien été reçu.' },
  { statut: 'pris-en-charge', libelle: 'Pris en charge', detail: 'Une équipe s’occupe du problème.' },
  { statut: 'resolu', libelle: 'Résolu', detail: 'Le problème est réglé. Merci pour votre aide !' },
];

export const MAX_PHOTOS = 3;
export const MAX_CARACTERES = 250;

/** Délais du suivi automatique (en millisecondes). */
const DELAI_PRISE_EN_CHARGE = 60 * 1000;
const DELAI_RESOLUTION = 5 * 60 * 1000;

/** État d'un signalement à un instant donné. */
export function statutDe(s: Signalement, maintenant: number): Statut {
  if (s.statutFige) return s.statutFige;
  const ecoule = maintenant - s.creeLe;
  if (ecoule >= DELAI_RESOLUTION) return 'resolu';
  if (ecoule >= DELAI_PRISE_EN_CHARGE) return 'pris-en-charge';
  return 'envoye';
}

/** Heure à laquelle chaque étape a été (ou sera) atteinte. */
export function dateEtape(s: Signalement, statut: Statut): number {
  if (statut === 'pris-en-charge') return s.creeLe + DELAI_PRISE_EN_CHARGE;
  if (statut === 'resolu') return s.creeLe + DELAI_RESOLUTION;
  return s.creeLe;
}

/** « Denfert-Rochereau – Ligne 4 » */
export function lieuDe(s: Pick<Signalement, 'stationId' | 'ligneId'>): string {
  return `${trouverStation(s.stationId)?.nom ?? ''} – ${nomCourt(s.ligneId)}`;
}

/** Choix proposés dans la liste « Station » : chaque station avec chacune de ses lignes. */
export const choixStations = stations
  .flatMap((station) => station.lignes.map((ligneId) => ({ stationId: station.id, ligneId })))
  .sort((a, b) => lieuDe(a).localeCompare(lieuDe(b), 'fr'));

/** « Aujourd'hui à 08:12 », « Hier à 18:40 » ou « 28 nov. à 09:05 ». */
export function dateLisible(ms: number): string {
  const date = new Date(ms);
  const heure = date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  const aujourdhui = new Date();
  const hier = new Date();
  hier.setDate(aujourdhui.getDate() - 1);
  if (date.toDateString() === aujourdhui.toDateString()) return `Aujourd’hui à ${heure}`;
  if (date.toDateString() === hier.toDateString()) return `Hier à ${heure}`;
  return `${date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} à ${heure}`;
}

/** Signalement d'exemple, présent au premier lancement (comme « 1 signalement » sur la maquette). */
export function signalementExemple(): Signalement {
  return {
    id: 'exemple',
    stationId: 'denfert',
    ligneId: 'm4',
    description: 'Ascenseur en panne côté quai direction Porte de Clignancourt depuis ce matin.',
    photos: [],
    creeLe: Date.now() - 45 * 60 * 1000, // il y a 45 minutes
    statutFige: 'pris-en-charge',
  };
}
