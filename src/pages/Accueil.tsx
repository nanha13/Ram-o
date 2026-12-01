import { Link } from 'react-router-dom';
import { alertes, alertesDeLaLigne, trouverAlerte } from '../data/alertes';
import { lignesFavorites, trouverLigne } from '../data/lignes';
import { distanceStationProche, stationProcheId, trouverStation } from '../data/stations';
import { trajetDuMatin } from '../data/trajets';
import type { Alerte } from '../data/types';
import { EtatTag, texteEtatAlerte } from '../components/EtatTag';
import { Icon } from '../components/Icon';
import { LigneBadge, LigneBadges } from '../components/LigneBadge';
import { ListeAscenseurs } from '../components/ListeAscenseurs';
import { PageTitre } from '../components/PageTitre';

/*
  ÉCRAN ACCUEIL
  1. Le trajet du matin (avec la perturbation sur la ligne 4)
  2. Les lignes favorites et leur état
  3. La station la plus proche et ses ascenseurs
*/
export function Accueil() {
  return (
    <>
      <PageTitre titre="Bonjour !" sousTitre="Voici l’essentiel pour vous déplacer ce matin." />
      <TrajetDuMatin />
      <LignesFavorites />
      <StationProche />
    </>
  );
}

/* ---------- 1. Trajet du matin ---------- */
function TrajetDuMatin() {
  const trajet = trajetDuMatin;
  const alerte = trajet.alerteId ? trouverAlerte(trajet.alerteId) : undefined;

  return (
    <section className="section" aria-labelledby="titre-trajet">
      <h2 id="titre-trajet">{trajet.nom}</h2>

      <div className={`carte trajet${alerte ? ' carte--alerte' : ''}`}>
        <div className="trajet__parcours">
          <LigneBadges ligneIds={trajet.lignes} />
          <p className="trajet__stations">
            <span>{trajet.depart}</span>
            <span className="trajet__fleche">
              <span aria-hidden="true">↓ </span>vers
            </span>
            <span>{trajet.arrivee}</span>
          </p>
        </div>

        {alerte ? (
          <>
            <EtatTag etat={alerte.etat} texte={texteEtatAlerte(alerte)} />
            <p>{alerte.resume}</p>
          </>
        ) : (
          <EtatTag etat="ok" texte="Trafic normal" />
        )}

        <dl className="trajet__horaires">
          <div>
            <dt>Départ</dt>
            <dd>{trajet.heureDepart}</dd>
          </div>
          <div>
            <dt>Arrivée estimée</dt>
            <dd>
              {trajet.arriveeEstimee}{' '}
              {trajet.arriveeEstimee !== trajet.arriveePrevue && (
                <span className="barre">
                  <span className="visually-hidden">au lieu de </span>
                  {trajet.arriveePrevue}
                </span>
              )}
            </dd>
          </div>
        </dl>

        {alerte && (
          <div className="actions">
            <Link to={`/trajets?alerte=${alerte.id}`} className="bouton bouton--principal">
              Trouver un autre trajet
            </Link>
            <Link to={`/alertes/${alerte.id}`} className="bouton bouton--secondaire">
              Voir l’alerte
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

/* ---------- 2. Lignes favorites ---------- */

/** Alerte de trafic la plus importante d'une ligne (on ignore les ascenseurs ici). */
function alertePrincipale(ligneId: string): Alerte | undefined {
  const priorite = { perturbe: 0, incertain: 1, ok: 2 };
  return alertesDeLaLigne(ligneId)
    .filter((alerte) => alerte.type !== 'ascenseur')
    .sort((a, b) => priorite[a.etat] - priorite[b.etat])[0];
}

function LignesFavorites() {
  return (
    <section className="section" aria-labelledby="titre-favoris">
      <div className="section__entete">
        <h2 id="titre-favoris">Mes lignes favorites</h2>
        <Link to="/alertes?filtre=mes-lignes" className="lien">
          Voir les alertes
        </Link>
      </div>

      <ul className="liste-carte">
        {lignesFavorites.map((ligneId) => {
          const ligne = trouverLigne(ligneId);
          if (!ligne) return null;
          const alerte = alertePrincipale(ligneId);

          const contenu = (
            <>
              <LigneBadge ligneId={ligneId} />
              <span className="rangee__texte">
                <span className="rangee__titre" aria-hidden="true">
                  {ligne.nom}
                </span>
                <EtatTag
                  etat={alerte ? alerte.etat : 'ok'}
                  texte={alerte ? texteEtatAlerte(alerte) : 'Trafic normal'}
                />
                <span className="rangee__sous-titre">{alerte ? alerte.resume : 'Aucune perturbation signalée'}</span>
              </span>
            </>
          );

          return (
            <li key={ligneId}>
              {alerte ? (
                <Link to={`/alertes/${alerte.id}`} className="rangee">
                  {contenu}
                  <span className="rangee__chevron">
                    <Icon nom="chevron" taille={20} />
                  </span>
                </Link>
              ) : (
                <div className="rangee">{contenu}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ---------- 3. Station proche ---------- */
function StationProche() {
  const station = trouverStation(stationProcheId);
  if (!station) return null;

  const nbAlertesAscenseurs = alertes.filter((a) => a.type === 'ascenseur' && a.etat !== 'ok').length;

  return (
    <section className="section" aria-labelledby="titre-station">
      <div className="section__entete">
        <h2 id="titre-station">Station proche</h2>
        <Link to="/alertes?filtre=ascenseurs" className="lien">
          Alertes ascenseurs ({nbAlertesAscenseurs})
        </Link>
      </div>

      <div className="carte station">
        <div className="station__entete">
          <span className="station__icone">
            <Icon nom="position" />
          </span>
          <div>
            <h3>{station.nom}</h3>
            <p className="station__distance">{distanceStationProche}</p>
          </div>
        </div>
        <LigneBadges ligneIds={station.lignes} />
        <ListeAscenseurs station={station} />
      </div>
    </section>
  );
}
