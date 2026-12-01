/*
  TYPES : la « forme » de nos données.
  TypeScript vérifie que chaque donnée inventée respecte bien cette forme.
*/

/** Les 3 états possibles, partout dans l'appli (rouge / ambre / vert). */
export type Etat = 'perturbe' | 'incertain' | 'ok';

export type Mode = 'metro' | 'rer' | 'tram' | 'bus';

export interface Ligne {
  id: string;            // identifiant interne, ex. "m4"
  mode: Mode;
  numero: string;        // ce qui s'affiche dans la pastille, ex. "4"
  nom: string;           // nom lu par les lecteurs d'écran, ex. "Métro ligne 4"
  couleur: string;       // couleur de fond de la pastille
  couleurTexte: string;  // couleur du numéro (choisie pour un bon contraste)
}

export interface Ascenseur {
  id: string;
  nom: string;           // ex. "Rue → salle des billets"
  etat: Etat;
  detail: string;        // ex. "Hors service depuis 07:40"
}

export interface Station {
  id: string;
  nom: string;
  lignes: string[];      // identifiants des lignes qui passent par la station
  ascenseurs: Ascenseur[];
  miseAJour: string;     // heure de la dernière mise à jour (fictive)
}

export type TypeAlerte = 'perturbation' | 'retard' | 'ascenseur';

export interface Alerte {
  id: string;
  type: TypeAlerte;
  etat: Etat;
  lignes: string[];      // lignes concernées
  stationId?: string;    // station concernée (pour les ascenseurs)
  titre: string;
  resume: string;        // texte court pour la liste
  description: string;   // texte complet pour le détail
  depuis: string;        // heure de début
  finEstimee?: string;   // heure de fin estimée, si connue
  retardMinutes?: number;
  conseils: string[];    // « Ce que vous pouvez faire »
}

export interface Trajet {
  id: string;
  nom: string;
  depart: string;
  arrivee: string;
  lignes: string[];
  heureDepart: string;
  arriveePrevue: string;   // horaire habituel
  arriveeEstimee: string;  // horaire avec la perturbation
  alerteId?: string;       // alerte qui touche ce trajet
}
