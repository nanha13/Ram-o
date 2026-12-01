import { Link, useSearchParams } from 'react-router-dom';
import { alertes } from '../data/alertes';
import { lignesFavorites } from '../data/lignes';
import type { Alerte } from '../data/types';
import { EtatIcone, EtatTag, texteCourtAlerte, texteEtatAlerte } from '../components/EtatTag';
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
  { valeur: 'ascenseurs', libelle: 'Accessibilité' },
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

/* Carte d'une alerte : grande icône d'état à gauche, comme sur la maquette. */
function CarteAlerte({ alerte }: { alerte: Alerte }) {
  return (
    <Link to={`/alertes/${alerte.id}`} className="carte alerte-carte">
      <EtatIcone etat={alerte.etat} />
      <div className="alerte-resume__corps">
        <div className="bloc__haut">
          <h2 className="alerte-resume__titre">{alerte.titre}</h2>
          <EtatTag etat={alerte.etat} texte={texteEtatAlerte(alerte)} texteCourt={texteCourtAlerte(alerte)} />
        </div>
        <p className="alerte-carte__meta note">
          <LigneBadges ligneIds={alerte.lignes} />
          <span>Depuis {alerte.depuis}</span>
        </p>
        <p className="alerte-resume__texte">{alerte.resume}</p>
      </div>
      <span className="rangee__chevron">
        <Icon nom="chevron" taille={20} />
      </span>
    </Link>
  );
}
