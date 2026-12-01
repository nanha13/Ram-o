import type { BilanAcces } from '../data/itineraires';
import { EtatTag } from './EtatTag';
import { Icon } from './Icon';

/*
  ÉTIQUETTE D'ACCESSIBILITÉ d'un itinéraire :
  « Sans escalier » (vert), « Ascenseur à confirmer » (ambre), « Ascenseur hors service » (rouge)
  ou « Avec escaliers » (gris : ce n'est pas une panne, juste une information).
*/
export function TagAcces({ bilan }: { bilan: BilanAcces }) {
  if (bilan.etat === 'neutre') {
    return (
      <span className="etat etat--neutre">
        <Icon nom="escalier" taille={16} />
        {bilan.texte}
      </span>
    );
  }
  return <EtatTag etat={bilan.etat} texte={bilan.texte} />;
}
