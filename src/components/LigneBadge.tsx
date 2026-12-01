import { trouverLigne } from '../data/lignes';

/*
  PASTILLE DE LIGNE : « 4 », « 6 », « B »…
  Le numéro est visible, et le nom complet (« Métro ligne 4 ») est lu par les lecteurs d'écran.
*/
export function LigneBadge({ ligneId }: { ligneId: string }) {
  const ligne = trouverLigne(ligneId);
  if (!ligne) return null;

  return (
    <span className="pastilles-item">
      <span
        className={`pastille-ligne${ligne.mode === 'rer' ? ' pastille-ligne--rer' : ''}`}
        style={{ background: ligne.couleur, color: ligne.couleurTexte }}
        aria-hidden="true"
      >
        {ligne.numero}
      </span>
      <span className="visually-hidden">{ligne.nom}</span>
    </span>
  );
}

/** Plusieurs pastilles côte à côte. */
export function LigneBadges({ ligneIds }: { ligneIds: string[] }) {
  return (
    <span className="pastilles">
      {ligneIds.map((id) => (
        <LigneBadge key={id} ligneId={id} />
      ))}
    </span>
  );
}
