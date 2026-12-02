import { alertes, estEnCours, titreCourt } from './alertes';
import { nomCourt } from './lignes';
import { trouverStation } from './stations';
import type { Alerte } from './types';
import { jourAujourdhui, type Preferences } from '../preferences/Preferences';

/*
  NOTIFICATIONS SIMULÉES
  Pas de vraies notifications du téléphone (il n'y a pas de serveur) : on fabrique des exemples
  à partir des alertes en cours, en respectant les choix du Profil :
  - notifications activées ;
  - aujourd'hui fait partie des jours choisis ;
  - seulement les lignes où « Me notifier » est activé.
*/

export interface Notification {
  id: string;      // le même que l'alerte d'origine
  alerteId: string;
  titre: string;   // ex. « Ligne 4 : +10 min »
  texte: string;   // ex. « Incident technique à Châtelet… »
  heure: string;   // ex. « 08:05 »
}

/** Titre court d'une notification, comme sur la maquette : « Ligne 4 : +7 min ». */
function titreNotification(alerte: Alerte): string {
  const lignes = alerte.lignes.map(nomCourt).join(', ');
  if (alerte.type !== 'ascenseur' && alerte.retardMinutes) return `${lignes} : +${alerte.retardMinutes} min`;
  if (alerte.type === 'ascenseur' && alerte.stationId) {
    return `${titreCourt(alerte)} · ${trouverStation(alerte.stationId)?.nom}`;
  }
  return titreCourt(alerte);
}

/** Pourquoi il n'y a pas de notification aujourd'hui (ou rien si tout est actif). */
export function raisonSansNotification(p: Preferences): string | undefined {
  if (!p.notificationsActives) return 'Les notifications sont désactivées dans votre profil.';
  if (!p.joursNotification.includes(jourAujourdhui())) return 'Aujourd’hui ne fait pas partie de vos jours de notification.';
  if (p.notifications.length === 0) return 'Aucune ligne n’a « Me notifier » activé.';
  return undefined;
}

/** Notifications du jour, de la plus récente à la plus ancienne. */
export function notificationsPour(p: Preferences): Notification[] {
  if (raisonSansNotification(p)) return [];
  return alertes
    .filter((a) => a.etat !== 'ok' && estEnCours(a) && a.lignes.some((id) => p.notifications.includes(id)))
    .sort((a, b) => b.depuis.localeCompare(a.depuis))
    .map((a) => ({ id: a.id, alerteId: a.id, titre: titreNotification(a), texte: a.resume, heure: a.depuis }));
}
