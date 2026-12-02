import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { signalementExemple, type Signalement } from '../data/signalements';

/*
  MÉMOIRE DES SIGNALEMENTS
  - la liste des signalements envoyés, gardée dans le téléphone (localStorage) ;
  - « maintenant », mis à jour toutes les 5 secondes : le suivi avance donc tout seul à l'écran.
*/

const CLE = 'rameo-signalements';

function lire(): Signalement[] {
  try {
    const texte = localStorage.getItem(CLE);
    return texte ? JSON.parse(texte) : [signalementExemple()];
  } catch {
    return [signalementExemple()];
  }
}

/** Enregistre ; renvoie false si le téléphone n'a plus de place (photos trop nombreuses). */
function enregistrer(liste: Signalement[]): boolean {
  try {
    localStorage.setItem(CLE, JSON.stringify(liste));
    return true;
  } catch {
    return false;
  }
}

interface ContexteSignalements {
  signalements: Signalement[];
  maintenant: number;
  ajouter: (s: Signalement) => boolean;
  toutEffacer: () => void;
}

const Contexte = createContext<ContexteSignalements | null>(null);

export function SignalementsProvider({ children }: { children: ReactNode }) {
  const [signalements, setSignalements] = useState<Signalement[]>(lire);
  const [maintenant, setMaintenant] = useState(Date.now());

  // Toutes les 5 secondes, on met l'heure à jour : les états « Pris en charge », « Résolu » apparaissent seuls.
  useEffect(() => {
    const minuterie = window.setInterval(() => setMaintenant(Date.now()), 5000);
    return () => window.clearInterval(minuterie);
  }, []);

  const valeur: ContexteSignalements = {
    signalements,
    maintenant,
    ajouter: (s) => {
      const nouvelleListe = [s, ...signalements]; // le plus récent en premier
      if (!enregistrer(nouvelleListe)) return false;
      setSignalements(nouvelleListe);
      setMaintenant(Date.now());
      return true;
    },
    toutEffacer: () => {
      const depart = [signalementExemple()];
      enregistrer(depart);
      setSignalements(depart);
    },
  };

  return <Contexte.Provider value={valeur}>{children}</Contexte.Provider>;
}

export function useSignalements(): ContexteSignalements {
  const contexte = useContext(Contexte);
  if (!contexte) throw new Error('useSignalements doit être utilisé dans <SignalementsProvider>');
  return contexte;
}
