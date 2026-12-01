import type { Station } from '../data/types';
import { EtatTag, texteEtatAscenseur } from './EtatTag';
import { Icon } from './Icon';

/* Liste des ascenseurs d'une station avec leur état. */
export function ListeAscenseurs({ station }: { station: Station }) {
  return (
    <>
      <ul className="ascenseurs" aria-label={`Ascenseurs de la station ${station.nom}`}>
        {station.ascenseurs.map((ascenseur) => (
          <li key={ascenseur.id}>
            <span className="ascenseur__nom">
              <Icon nom="ascenseur" taille={20} />
              <span>
                <span className="visually-hidden">Ascenseur </span>
                {ascenseur.nom}
                {ascenseur.etat !== 'ok' && <span className="note ascenseur__detail">{ascenseur.detail}</span>}
              </span>
            </span>
            <EtatTag etat={ascenseur.etat} texte={texteEtatAscenseur(ascenseur.etat)} />
          </li>
        ))}
      </ul>
      <p className="note">Mis à jour à {station.miseAJour}</p>
    </>
  );
}
