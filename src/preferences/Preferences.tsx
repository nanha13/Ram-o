import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { favorisParDefaut, notificationsParDefaut } from '../data/lignes';

/*
  PRÉFÉRENCES DE L'UTILISATEUR
  - profil : nom, e-mail, photo ;
  - profil de voyage : « J'évite les escaliers » ;
  - lignes favorites et lignes « Me notifier » ;
  - notifications : activées ou non, et jours de la semaine ;
  - réglages d'affichage (texte plus grand, contraste renforcé, réduire les animations) ;
  - notifications déjà vues (pour le point orange sur la cloche).

  Elles sont partagées par tous les écrans grâce à un « contexte » React,
  et mémorisées dans le téléphone (localStorage) : elles restent après fermeture de l'appli.
*/

/** Jours de la semaine, dans l'ordre (0 = lundi). */
export const JOURS = ['L', 'Ma', 'Me', 'J', 'V', 'S', 'D'] as const;
export const JOURS_COMPLETS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];

export interface Preferences {
  nom: string;
  email: string;
  photo: string | null;          // photo de profil (image enregistrée sous forme de texte), ou rien
  eviteEscaliers: boolean;       // « Mon profil de voyage »
  favoris: string[];
  notifications: string[];       // lignes avec « Me notifier »
  notificationsActives: boolean; // interrupteur général des notifications
  joursNotification: number[];   // 0 = lundi … 6 = dimanche
  texteGrand: boolean;
  contrasteRenforce: boolean;
  animationsReduites: boolean;
  notificationsVues: string[];
}

export type Reglage = 'texteGrand' | 'contrasteRenforce' | 'animationsReduites' | 'eviteEscaliers' | 'notificationsActives';

export const valeursParDefaut: Preferences = {
  nom: 'Camille D.',
  email: 'camille.exemple@mail.fr',
  photo: null,
  eviteEscaliers: true,
  favoris: favorisParDefaut,
  notifications: notificationsParDefaut,
  notificationsActives: true,
  joursNotification: [0, 1, 2, 3, 4],
  texteGrand: false,
  contrasteRenforce: false,
  animationsReduites: false,
  notificationsVues: [],
};

const CLE = 'rameo-preferences';

/** Relit les préférences enregistrées (ou les valeurs par défaut si rien n'est enregistré). */
function lire(): Preferences {
  try {
    const texte = localStorage.getItem(CLE);
    if (!texte) return valeursParDefaut;
    return { ...valeursParDefaut, ...JSON.parse(texte) };
  } catch {
    // Navigation privée, stockage bloqué… : on garde simplement les valeurs par défaut.
    return valeursParDefaut;
  }
}

function enregistrer(preferences: Preferences) {
  try {
    localStorage.setItem(CLE, JSON.stringify(preferences));
  } catch {
    // Pas grave (ex. stockage plein) : les préférences restent valables jusqu'à la fermeture de l'appli.
  }
}

interface ContextePreferences {
  preferences: Preferences;
  basculerFavori: (ligneId: string) => void;
  basculerNotification: (ligneId: string) => void;
  basculerJour: (jour: number) => void;
  changerReglage: (reglage: Reglage, valeur: boolean) => void;
  changerProfil: (modifs: Partial<Pick<Preferences, 'nom' | 'email' | 'photo'>>) => void;
  marquerNotificationsVues: (ids: string[]) => void;
  toutEffacer: () => void;
}

const Contexte = createContext<ContextePreferences | null>(null);

/** Ajoute l'élément s'il n'y est pas, l'enlève sinon. */
function basculer<T>(liste: T[], element: T): T[] {
  return liste.includes(element) ? liste.filter((x) => x !== element) : [...liste, element];
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<Preferences>(lire);

  // À chaque changement : on enregistre, et on applique les réglages d'affichage sur <html>.
  useEffect(() => {
    enregistrer(preferences);
    const html = document.documentElement.classList;
    html.toggle('texte-grand', preferences.texteGrand);
    html.toggle('contraste-renforce', preferences.contrasteRenforce);
    html.toggle('animations-reduites', preferences.animationsReduites);
  }, [preferences]);

  const valeur: ContextePreferences = {
    preferences,
    basculerFavori: (ligneId) =>
      setPreferences((p) => {
        const estFavori = p.favoris.includes(ligneId);
        return {
          ...p,
          favoris: basculer(p.favoris, ligneId),
          // Une nouvelle favorite est notifiée par défaut ; une ligne retirée ne l'est plus.
          notifications: estFavori
            ? p.notifications.filter((x) => x !== ligneId)
            : [...new Set([...p.notifications, ligneId])],
        };
      }),
    basculerNotification: (ligneId) =>
      setPreferences((p) => ({ ...p, notifications: basculer(p.notifications, ligneId) })),
    basculerJour: (jour) =>
      setPreferences((p) => ({ ...p, joursNotification: basculer(p.joursNotification, jour).sort() })),
    changerReglage: (reglage, valeurReglage) => setPreferences((p) => ({ ...p, [reglage]: valeurReglage })),
    changerProfil: (modifs) => setPreferences((p) => ({ ...p, ...modifs })),
    marquerNotificationsVues: (ids) =>
      setPreferences((p) =>
        ids.every((id) => p.notificationsVues.includes(id))
          ? p // rien de nouveau : on ne change rien (évite de redessiner pour rien)
          : { ...p, notificationsVues: [...new Set([...p.notificationsVues, ...ids])] },
      ),
    toutEffacer: () => setPreferences(valeursParDefaut),
  };

  return <Contexte.Provider value={valeur}>{children}</Contexte.Provider>;
}

/** À utiliser dans un écran : const { preferences, basculerFavori } = usePreferences(); */
export function usePreferences(): ContextePreferences {
  const contexte = useContext(Contexte);
  if (!contexte) throw new Error('usePreferences doit être utilisé dans <PreferencesProvider>');
  return contexte;
}

/** Numéro du jour d'aujourd'hui (0 = lundi … 6 = dimanche). */
export function jourAujourdhui(): number {
  return (new Date().getDay() + 6) % 7;
}
