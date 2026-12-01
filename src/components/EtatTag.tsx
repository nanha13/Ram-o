import type { Alerte, Etat } from '../data/types';
import { Icon, type NomIcone } from './Icon';

/*
  ÉTIQUETTE D'ÉTAT : rouge (perturbé), ambre (incertain), vert (fonctionne).
  Règle de la charte : toujours une icône ET un texte, jamais la couleur seule.
*/

const icones: Record<Etat, NomIcone> = {
  perturbe: 'danger',
  incertain: 'question',
  ok: 'valide',
};

const textesParDefaut: Record<Etat, string> = {
  perturbe: 'Perturbé',
  incertain: 'À confirmer',
  ok: 'Fonctionne',
};

interface EtatTagProps {
  etat: Etat;
  texte?: string;      // pour remplacer le texte par défaut, ex. « Hors service »
  texteCourt?: string; // version courte affichée (ex. « +10 min ») ; le texte complet reste lu à voix haute
}

export function EtatTag({ etat, texte, texteCourt }: EtatTagProps) {
  const complet = texte ?? textesParDefaut[etat];
  return (
    <span className={`etat etat--${etat}`}>
      <Icon nom={icones[etat]} taille={16} />
      {texteCourt ? (
        <>
          <span aria-hidden="true">{texteCourt}</span>
          <span className="visually-hidden">{complet}</span>
        </>
      ) : (
        complet
      )}
    </span>
  );
}

/*
  GRANDE ICÔNE D'ÉTAT (rond coloré à gauche des cartes, comme sur la maquette).
  Elle est décorative : le texte de l'état est toujours écrit à côté (EtatTag ou titre).
*/
export function EtatIcone({ etat }: { etat: Etat }) {
  return (
    <span className={`etat-icone etat-icone--${etat}`} aria-hidden="true">
      <Icon nom={icones[etat]} taille={22} />
    </span>
  );
}

/** Texte court pour une pastille : « +10 min », « À confirmer », « Hors service », « À l'heure ». */
export function texteCourtAlerte(alerte: Alerte | undefined): string {
  if (!alerte) return 'À l’heure';
  if (alerte.type === 'ascenseur') return texteEtatAlerte(alerte);
  if (alerte.retardMinutes) return `+${alerte.retardMinutes} min`;
  return textesParDefaut[alerte.etat];
}

/** Texte de l'étiquette pour une alerte (ex. « Perturbé · +10 min », « Hors service »). */
export function texteEtatAlerte(alerte: Alerte): string {
  if (alerte.type === 'ascenseur') {
    return { perturbe: 'Hors service', incertain: 'À confirmer', ok: 'Fonctionne' }[alerte.etat];
  }
  const base = textesParDefaut[alerte.etat];
  return alerte.retardMinutes ? `${base} · +${alerte.retardMinutes} min` : base;
}

/** Texte de l'étiquette pour un ascenseur. */
export function texteEtatAscenseur(etat: Etat): string {
  return { perturbe: 'Hors service', incertain: 'À confirmer', ok: 'Fonctionne' }[etat];
}
