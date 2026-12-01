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

/** Une position sur la carte : [latitude, longitude]. */
export type Position = [number, number];

export interface Station {
  id: string;
  nom: string;
  lignes: string[];      // identifiants des lignes qui passent par la station
  ascenseurs: Ascenseur[];
  miseAJour: string;     // heure de la dernière mise à jour (fictive)
  position: Position;    // emplacement sur la carte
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

/*
  ITINÉRAIRES ALTERNATIFS (sprint 2)
*/

/** Comment on accède au quai ou à la sortie pendant une étape. */
export type Acces =
  | { type: 'ascenseur'; stationId: string; ascenseurId: string } // l'état est lu dans stations.ts
  | { type: 'escalier'; lieu: string }                             // ex. « la sortie de Châtelet – Les Halles »
  | { type: 'plain-pied'; texte: string };                         // ex. « Bus avec rampe d'accès »

/** Une étape : soit un morceau à pied, soit un morceau en métro, RER, tram ou bus. */
export type Etape =
  | {
      type: 'marche';
      texte: string;     // ex. « Rejoindre l'arrêt du bus 38 »
      duree: number;     // en minutes
      acces?: Acces[];
      trace: Position[]; // le chemin sur la carte, point par point
    }
  | {
      type: 'transport';
      ligneId: string;
      de: string;        // nom de la station de montée
      vers: string;      // nom de la station de descente
      direction: string;
      arrets: number;    // nombre d'arrêts
      duree: number;     // en minutes, sans retard
      acces?: Acces[];   // ascenseurs, escaliers… pour monter et descendre
      trace: Position[]; // le chemin sur la carte (une position par arrêt)
    };

export interface Itineraire {
  id: string;
  nom: string;           // ex. « RER B puis bus 38 »
  departId: string;      // identifiant de la station de départ
  arriveeId: string;     // identifiant de la station d'arrivée
  habituel?: boolean;    // vrai pour le trajet habituel de l'utilisateur
  etapes: Etape[];
}
