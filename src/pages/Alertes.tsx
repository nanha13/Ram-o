import { Link, useSearchParams } from 'react-router-dom';
import { alertes } from '../data/alertes';
import { lignesFavorites } from '../data/lignes';
import type { Alerte } from '../data/types';
import { EtatTag, texteEtatAlerte } from '../components/EtatTag';
import { Icon } from '../components/Icon';
import { LigneBadges } from '../components/LigneBadge';
import { PageTitre } from '../components/PageTitre';

/*
  ÉCRAN ALERTES : liste filtrable.
  Le filtre choisi est rangé dans l'adresse (ex. /alertes?filtre=ascenseurs) :
  on peut donc y arriver directement depuis l'accueil, et le bouton « retour » le conserve.
*/

type Filtre = 'toutes' | 'mes-lignes' | 'ascenseurs';

const filtres: { valeur: Filtre; libelle: string }[] = [
  { valeur: 'toutes', libelle: 'Toutes' },
  { valeur: 'mes-lignes', libelle: 'Mes lignes' },
  { valeur: 'ascenseurs', libelle: 'Ascenseurs' },
];

function filtrer(liste: Alerte[], filtre: Filtre): Alerte[] {
  if (filtre === 'mes-lignes') {
    return liste.filter((alerte) => alerte.lignes.some((id) => lignesFavorites.includes(id)));
  }
  if (filtre === 'ascenseurs') {
    return liste.filter((alerte) => alerte.type === 'ascenseur');
  }
  return liste;
}

export function Alertes() {
  const [parametres, setParametres] = useSearchParams();
  const valeurAdresse = parametres.get('filtre');
  const filtreActif: Filtre = filtres.some((f) => f.valeur === valeurAdresse) ? (valeurAdresse as Filtre) : 'toutes';

  const resultat = filtrer(alertes, filtreActif);

  function choisirFiltre(filtre: Filtre) {
    setParametres(filtre === 'toutes' ? {} : { filtre }, { replace: true });
  }

  return (
    <>
      <PageTitre titre="Alertes" sousTitre="Perturbations, retards et ascenseurs sur le réseau." />

      <div className="section">
        <div className="filtres" role="group" aria-label="Filtrer les alertes">
          {filtres.map((filtre) => (
            <button
              key={filtre.valeur}
              type="button"
              className="filtre"
              aria-pressed={filtreActif === filtre.valeur}
              onClick={() => choisirFiltre(filtre.valeur)}
            >
              {filtre.libelle}
            </button>
          ))}
        </div>

        {/* role="status" : le lecteur d'écran annonce le nombre de résultats à chaque changement de filtre */}
        <p className="compteur" role="status">
          {resultat.length} alerte{resultat.length > 1 ? 's' : ''}
        </p>

        {resultat.length === 0 ? (
          <p className="carte vide">Aucune alerte pour ce filtre.</p>
        ) : (
          <ul className="liste-alertes">
            {resultat.map((alerte) => (
              <li key={alerte.id}>
                <CarteAlerte alerte={alerte} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

function CarteAlerte({ alerte }: { alerte: Alerte }) {
  return (
    <Link to={`/alertes/${alerte.id}`} className="carte alerte-resume">
      <div className="alerte-resume__corps">
        <div className="alerte-resume__haut">
          <LigneBadges ligneIds={alerte.lignes} />
          <EtatTag etat={alerte.etat} texte={texteEtatAlerte(alerte)} />
        </div>
        <h2 className="alerte-resume__titre">{alerte.titre}</h2>
        <p className="alerte-resume__texte">{alerte.resume}</p>
        <p className="note">Depuis {alerte.depuis}</p>
      </div>
      <span className="rangee__chevron">
        <Icon nom="chevron" taille={20} />
      </span>
    </Link>
  );
}
