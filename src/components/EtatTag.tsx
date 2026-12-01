import type { Alerte, Etat } from '../data/types';
import { Icon, type NomIcone } from './Icon';

/*
  ÉTATS : rouge (perturbé), ambre (incertain), vert (fonctionne).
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

/* ---------- Pastille d'état (« +10 min », « À l'heure », « Hors service »…) ---------- */
interface EtatTagProps {
  etat: Etat;
  texte?: string;      // pour remplacer le texte par défaut, ex. « Hors service »
  texteCourt?: string; // version courte affichée (ex. « +10 min ») ; le texte complet reste lu à voix haute
  sansIcone?: boolean; // seulement quand une grande icône d'état est déjà à côté (maquette)
}

export function EtatTag({ etat, texte, texteCourt, sansIcone = false }: EtatTagProps) {
  const complet = texte ?? textesParDefaut[etat];
  return (
    <span className={`etat etat--${etat}`}>
      {!sansIcone && <Icon nom={icones[etat]} taille={16} />}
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
  ---------- Grande icône d'état, PLEINE comme sur la maquette ----------
  - perturbé : triangle rouge plein avec « ! » blanc
  - incertain : horloge ambre
  - fonctionne : rond vert plein avec une coche blanche
  On peut aussi afficher une autre icône (ex. fauteuil roulant pour les ascenseurs).
  Elle est décorative : l'état est toujours écrit à côté.
*/
export function EtatIcone({ etat, icone }: { etat: Etat; icone?: NomIcone }) {
  if (icone) {
    return (
      <span className="etat-icone etat-icone--neutre" aria-hidden="true">
        <Icon nom={icone} taille={32} />
      </span>
    );
  }
  return (
    <span className={`etat-icone etat-icone--${etat}`} aria-hidden="true">
      <svg width="36" height="36" viewBox="0 0 36 36" focusable="false">
        {etat === 'perturbe' && (
          <>
            <path d="M15.4 4.5a3 3 0 0 1 5.2 0l13 22.5a3 3 0 0 1-2.6 4.5H5a3 3 0 0 1-2.6-4.5z" fill="currentColor" />
            <path d="M18 12v8" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="18" cy="25.5" r="2" fill="#fff" />
          </>
        )}
        {etat === 'incertain' && (
          <>
            <circle cx="18" cy="18" r="14" fill="none" stroke="currentColor" strokeWidth="3.5" />
            <path d="M18 10v8.5l5 3" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
          </>
        )}
        {etat === 'ok' && (
          <>
            <circle cx="18" cy="18" r="15" fill="currentColor" />
            <path d="m11 18.5 4.8 4.8L25.5 13" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}
      </svg>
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

/** Texte court pour une pastille : « +10 min », « À confirmer », « Hors service », « À l'heure ». */
export function texteCourtAlerte(alerte: Alerte | undefined): string {
  if (!alerte) return 'À l’heure';
  if (alerte.type === 'ascenseur') return texteEtatAlerte(alerte);
  if (alerte.retardMinutes) return `+${alerte.retardMinutes} min`;
  return textesParDefaut[alerte.etat];
}

/** Texte de l'étiquette pour un ascenseur. */
export function texteEtatAscenseur(etat: Etat): string {
  return { perturbe: 'Hors service', incertain: 'À confirmer', ok: 'Fonctionne' }[etat];
}
