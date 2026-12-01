import { Link, useParams } from 'react-router-dom';
import { trouverAlerte } from '../data/alertes';
import { trouverStation } from '../data/stations';
import { EtatIcone, EtatTag, texteEtatAlerte } from '../components/EtatTag';
import { Icon } from '../components/Icon';
import { LigneBadges } from '../components/LigneBadge';
import { ListeAscenseurs } from '../components/ListeAscenseurs';
import { PageTitre } from '../components/PageTitre';

/*
  DÉTAIL D'UNE ALERTE (adresse : /alertes/a1, /alertes/a2…)
  L'identifiant de l'alerte est lu dans l'adresse grâce à useParams().
*/
export function AlerteDetail() {
  const { id } = useParams();
  const alerte = id ? trouverAlerte(id) : undefined;

  const lienRetour = (
    <Link to="/alertes" className="lien-retour">
      <Icon nom="retour" taille={20} />
      Retour aux alertes
    </Link>
  );

  if (!alerte) {
    return (
      <>
        {lienRetour}
        <PageTitre titre="Alerte introuvable" sousTitre="Cette alerte n’existe pas ou n’est plus active." />
      </>
    );
  }

  const station = alerte.stationId ? trouverStation(alerte.stationId) : undefined;

  return (
    <>
      {lienRetour}
      <PageTitre titre={alerte.titre} />

      <div className="carte detail">
        <div className="alerte-resume__haut">
          <span className="alerte-carte__meta">
            <EtatIcone etat={alerte.etat} />
            <LigneBadges ligneIds={alerte.lignes} />
          </span>
          <EtatTag etat={alerte.etat} texte={texteEtatAlerte(alerte)} />
        </div>
        <p>{alerte.description}</p>
        <dl className="infos">
          <div>
            <dt>Depuis</dt>
            <dd>{alerte.depuis}</dd>
          </div>
          {alerte.finEstimee && (
            <div>
              <dt>Fin estimée</dt>
              <dd>{alerte.finEstimee} (estimation)</dd>
            </div>
          )}
          {alerte.retardMinutes !== undefined && (
            <div>
              <dt>Retard estimé</dt>
              <dd>+{alerte.retardMinutes} min</dd>
            </div>
          )}
        </dl>
      </div>

      {alerte.conseils.length > 0 && (
        <section className="section" aria-labelledby="titre-conseils">
          <h2 id="titre-conseils">Ce que vous pouvez faire</h2>
          <ul className="carte conseils">
            {alerte.conseils.map((conseil) => (
              <li key={conseil}>{conseil}</li>
            ))}
          </ul>
        </section>
      )}

      {station && (
        <section className="section" aria-labelledby="titre-ascenseurs">
          <h2 id="titre-ascenseurs">Ascenseurs à {station.nom}</h2>
          <div className="carte">
            <ListeAscenseurs station={station} />
          </div>
        </section>
      )}

      {/* Pas de bouton pour une alerte « remis en service » : il n'y a rien à contourner. */}
      {alerte.etat !== 'ok' && (
        <Link to={`/trajets?alerte=${alerte.id}`} className="bouton bouton--principal bouton--large">
          <Icon nom="trajets" taille={20} />
          Trouver un autre trajet
        </Link>
      )}
    </>
  );
}
