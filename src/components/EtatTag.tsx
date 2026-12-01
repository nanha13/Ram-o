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
  texte?: string; // pour remplacer le texte par défaut, ex. « Hors service »
}

export function EtatTag({ etat, texte }: EtatTagProps) {
  return (
    <span className={`etat etat--${etat}`}>
      <Icon nom={icones[etat]} taille={16} />
      {texte ?? textesParDefaut[etat]}
    </span>
  );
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
