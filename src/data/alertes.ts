import { nomCourt } from './lignes';
import { trouverStation } from './stations';
import type { Alerte } from './types';

/** Heure « actuelle » de la démonstration (le matin du trajet). */
export const HEURE_DEMO = '08:20';

/*
  ALERTES : perturbations, retards et ascenseurs.
  Tout est inventé pour la démonstration (heures, causes, durées).
*/
export const alertes: Alerte[] = [
  {
    id: 'a1',
    type: 'perturbation',
    etat: 'perturbe',
    lignes: ['m4'],
    titre: 'Ligne 4 : trafic perturbé',
    resume: 'Incident technique à Châtelet. Retards d’environ 10 minutes sur toute la ligne.',
    description:
      'Un incident technique à la station Châtelet ralentit la circulation sur l’ensemble de la ligne 4. Les trains circulent, mais avec des arrêts prolongés en station.',
    depuis: '08:05',
    finEstimee: '09:30',
    retardMinutes: 10,
    conseils: [
      'Prévoyez environ 10 minutes de plus.',
      'Si vous avez besoin d’un trajet sans escalier, vérifiez l’état des ascenseurs avant de partir.',
      'Un autre trajet peut être plus rapide : utilisez le bouton ci-dessous.',
    ],
  },
  {
    id: 'a2',
    type: 'ascenseur',
    etat: 'perturbe',
    lignes: ['m4'],
    stationId: 'denfert',
    titre: 'Ascenseur hors service à Denfert-Rochereau',
    resume: 'Quai ligne 4, direction Porte de Clignancourt. Accès sans escalier impossible à ce quai.',
    description:
      'L’ascenseur qui mène au quai de la ligne 4, direction Porte de Clignancourt, est hors service. Ce quai n’est plus accessible sans escalier.',
    depuis: '07:40',
    conseils: [
      'Pour un accès sans escalier, choisissez une autre station de départ.',
      'Les autres ascenseurs de la station sont indiqués ci-dessous.',
    ],
  },
  {
    id: 'a3',
    type: 'retard',
    etat: 'incertain',
    lignes: ['m6'],
    titre: 'Ligne 6 : retards possibles',
    resume: 'Trafic peut-être ralenti entre Nation et Bercy. Information à confirmer.',
    description:
      'Des voyageurs signalent un trafic ralenti entre Nation et Bercy. Cette information n’est pas encore confirmée par l’exploitant.',
    depuis: '08:12',
    retardMinutes: 3,
    conseils: ['Prévoyez quelques minutes de marge.', 'L’alerte sera mise à jour dès que l’information sera confirmée.'],
  },
  {
    id: 'a4',
    type: 'ascenseur',
    etat: 'incertain',
    lignes: ['rerb'],
    stationId: 'denfert',
    titre: 'Ascenseur à vérifier à Denfert-Rochereau',
    resume: 'Quai RER B, direction Paris. État non confirmé depuis 07:15.',
    description:
      'Nous n’avons pas reçu de mise à jour sur l’ascenseur du quai RER B (direction Paris) depuis 07:15. Il fonctionne peut-être, mais ce n’est pas certain.',
    depuis: '07:15',
    conseils: ['Si l’ascenseur est indispensable pour vous, prévoyez une solution de secours.'],
  },
  {
    id: 'a5',
    type: 'ascenseur',
    etat: 'perturbe',
    lignes: ['m6'],
    stationId: 'montparnasse',
    titre: 'Ascenseur en maintenance à Montparnasse-Bienvenüe',
    resume: 'Quai ligne 6, direction Nation. Retour prévu vers 12:00.',
    description: 'L’ascenseur du quai de la ligne 6, direction Nation, est en maintenance programmée.',
    depuis: '06:30',
    finEstimee: '12:00',
    conseils: ['Pour un accès sans escalier, descendez à la station suivante.'],
  },
  {
    id: 'a6',
    type: 'perturbation',
    etat: 'perturbe',
    lignes: ['m1'],
    titre: 'Ligne 1 : station Concorde fermée ce soir',
    resume: 'Travaux de 22:00 à la fin du service. Les trains ne s’arrêtent pas à Concorde.',
    description:
      'En raison de travaux, la station Concorde sera fermée ce soir de 22:00 à la fin du service. Les trains de la ligne 1 traverseront la station sans s’arrêter.',
    depuis: '22:00',
    conseils: ['Descendez à Tuileries ou Champs-Élysées – Clemenceau.'],
  },
  {
    id: 'a7',
    type: 'ascenseur',
    etat: 'ok',
    lignes: ['m1'],
    stationId: 'chatelet',
    titre: 'Ascenseur remis en service à Châtelet',
    resume: 'Quai ligne 1, direction La Défense. Fonctionne à nouveau.',
    description: 'L’ascenseur du quai de la ligne 1, direction La Défense, fonctionne de nouveau depuis 08:10.',
    depuis: '08:10',
    conseils: [],
  },
];

export function trouverAlerte(id: string): Alerte | undefined {
  return alertes.find((alerte) => alerte.id === id);
}

/** Vrai si l'alerte a déjà commencé à l'heure de la démo (« 22:00 » ce soir = pas encore). */
export function estEnCours(alerte: Alerte): boolean {
  return alerte.depuis <= HEURE_DEMO; // on peut comparer « 08:05 » et « 08:20 » comme du texte
}

/**
  Titre court d'une alerte, au format de la maquette :
  « Perturbation – Ligne 4 », « Retards – Ligne 6 », « Ascenseur en panne »…
*/
export function titreCourt(alerte: Alerte): string {
  const lignesTexte = alerte.lignes.map(nomCourt).join(', ');
  if (alerte.type === 'perturbation') return `Perturbation – ${lignesTexte}`;
  if (alerte.type === 'retard') return `Retards – ${lignesTexte}`;
  return { perturbe: 'Ascenseur en panne', incertain: 'Ascenseur à vérifier', ok: 'Ascenseur remis en service' }[
    alerte.etat
  ];
}

/** Sous-titre (seulement pour les ascenseurs) : « Station Denfert-Rochereau – Ligne 4 ». */
export function sousTitreAlerte(alerte: Alerte): string | undefined {
  if (alerte.type !== 'ascenseur' || !alerte.stationId) return undefined;
  const station = trouverStation(alerte.stationId);
  return `Station ${station?.nom} – ${alerte.lignes.map(nomCourt).join(', ')}`;
}

/** Alertes de TRAFIC en cours (sans les ascenseurs, sans les alertes « ce soir »). */
export function alertesTraficEnCours(): Alerte[] {
  return alertes.filter((a) => a.type !== 'ascenseur' && a.etat !== 'ok' && estEnCours(a));
}

/** La plus importante alerte de trafic en cours sur une ligne (utilisée par l'Accueil et le Profil). */
export function alerteTraficDeLaLigne(ligneId: string): Alerte | undefined {
  const priorite = { perturbe: 0, incertain: 1, ok: 2 };
  return alertesTraficEnCours()
    .filter((a) => a.lignes.includes(ligneId))
    .sort((a, b) => priorite[a.etat] - priorite[b.etat])[0];
}

/** Alertes qui concernent une ligne donnée. */
export function alertesDeLaLigne(ligneId: string): Alerte[] {
  return alertes.filter((alerte) => alerte.lignes.includes(ligneId));
}
