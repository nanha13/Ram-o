import { Link } from 'react-router-dom';
import { alertes, alertesDeLaLigne, trouverAlerte } from '../data/alertes';
import { lignesFavorites, trouverLigne } from '../data/lignes';
import { distanceStationProche, stationProcheId, trouverStation } from '../data/stations';
import { trajetDuMatin } from '../data/trajets';
import type { Alerte, Etat } from '../data/types';
import { EtatIcone, EtatTag, texteCourtAlerte, texteEtatAlerte } from '../components/EtatTag';
import { Icon, type NomIcone } from '../components/Icon';
import { LigneBadge, LigneBadges } from '../components/LigneBadge';
import { ListeAscenseurs } from '../components/ListeAscenseurs';
import { PageTitre } from '../components/PageTitre';

/*
  ÉCRAN ACCUEIL (forme : maquette docs/maquette.webp)
  1. Trafic en temps réel : état du réseau + trajet du matin
  2. Mes lignes favorites
  3. Accès rapide
  4. Station proche et ses ascenseurs
*/
export function Accueil() {
  return (
    <>
      <PageTitre titre="Bonjour !" sousTitre="Préparez votre trajet et restez informé en temps réel." />
      <Trafic />
      <LignesFavorites />
      <AccesRapide />
      <StationProche />
    </>
  );
}

/** Alerte de trafic la plus importante d'une ligne (on ignore les ascenseurs ici). */
function alertePrincipale(ligneId: string): Alerte | undefined {
  const priorite = { perturbe: 0, incertain: 1, ok: 2 };
  return alertesDeLaLigne(ligneId)
    .filter((alerte) => alerte.type !== 'ascenseur' && alerte.etat !== 'ok')
    .sort((a, b) => priorite[a.etat] - priorite[b.etat])[0];
}

/* ---------- 1. Trafic en temps réel ---------- */
function Trafic() {
  // État du réseau : on compte les lignes perturbées et celles « à confirmer ».
  const alertesTrafic = alertes.filter((a) => a.type !== 'ascenseur' && a.etat !== 'ok');
  const lignesPerturbees = new Set(alertesTrafic.filter((a) => a.etat === 'perturbe').flatMap((a) => a.lignes));
  const lignesIncertaines = new Set(alertesTrafic.filter((a) => a.etat === 'incertain').flatMap((a) => a.lignes));

  const etatReseau: Etat = lignesPerturbees.size > 0 ? 'perturbe' : lignesIncertaines.size > 0 ? 'incertain' : 'ok';
  const morceaux = [];
  if (lignesPerturbees.size > 0) morceaux.push(`${lignesPerturbees.size} ligne${lignesPerturbees.size > 1 ? 's' : ''} perturbée${lignesPerturbees.size > 1 ? 's' : ''}`);
  if (lignesIncertaines.size > 0) morceaux.push(`${lignesIncertaines.size} à confirmer`);
  const texteReseau = morceaux.length > 0 ? morceaux.join(', ') : 'Trafic global fluide';

  const trajet = trajetDuMatin;
  const alerte = trajet.alerteId ? trouverAlerte(trajet.alerteId) : undefined;

  return (
    <section className="section" aria-labelledby="titre-trafic">
      <h2 id="titre-trafic">Trafic en temps réel</h2>

      <div className="carte carte--pile">
        {/* État général du réseau */}
        <Link to="/alertes" className="bloc">
          <EtatIcone etat={etatReseau} />
          <span className="bloc__texte">
            <span className="bloc__titre">{texteReseau}</span>
            <span className="rangee__sous-titre">Voir toutes les alertes</span>
          </span>
          <span className="rangee__chevron">
            <Icon nom="chevron" taille={20} />
          </span>
        </Link>

        {/* Trajet du matin */}
        <div className="bloc trajet-matin">
          <EtatIcone etat={alerte ? alerte.etat : 'ok'} />
          <div className="bloc__texte">
            <div className="bloc__haut">
              <h3 className="bloc__titre">{trajet.nom}</h3>
              {alerte ? (
                <EtatTag etat={alerte.etat} texte={texteEtatAlerte(alerte)} texteCourt={texteCourtAlerte(alerte)} />
              ) : (
                <EtatTag etat="ok" texte="Trafic normal" texteCourt="À l’heure" />
              )}
            </div>
            <p className="trajet__ligne">
              <LigneBadges ligneIds={trajet.lignes} />
              <span>
                {trajet.depart} <span aria-hidden="true">→</span>
                <span className="visually-hidden">vers</span> {trajet.arrivee}
              </span>
            </p>
            {alerte && <p className="rangee__sous-titre">{alerte.resume}</p>}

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
        </div>
      </div>
    </section>
  );
}

/* ---------- 2. Lignes favorites ---------- */
function LignesFavorites() {
  return (
    <section className="section" aria-labelledby="titre-favoris">
      <div className="section__entete">
        <h2 id="titre-favoris">Mes lignes favorites</h2>
        <Link to="/alertes?filtre=mes-lignes" className="lien">
          Voir tout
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
              <span className="favori__nom" aria-hidden="true">
                {ligne.nom}
              </span>
              {alerte ? (
                <EtatTag etat={alerte.etat} texte={texteEtatAlerte(alerte)} texteCourt={texteCourtAlerte(alerte)} />
              ) : (
                <EtatTag etat="ok" texte="Trafic normal" texteCourt="À l’heure" />
              )}
              <span className="favori__etoile" aria-hidden="true">
                <Icon nom="etoile" taille={20} plein />
              </span>
            </>
          );

          return (
            <li key={ligneId}>
              {alerte ? (
                <Link to={`/alertes/${alerte.id}`} className="rangee favori">
                  {contenu}
                </Link>
              ) : (
                <div className="rangee favori">{contenu}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ---------- 3. Accès rapide ---------- */
const raccourcis: { libelle: string; lien: string; icone: NomIcone }[] = [
  { libelle: 'Itinéraire', lien: '/trajets', icone: 'trajets' },
  { libelle: 'Sans escalier', lien: '/trajets?sans-escalier=1', icone: 'accessible' },
  { libelle: 'Alertes', lien: '/alertes', icone: 'alertes' },
  { libelle: 'Ascenseurs', lien: '/alertes?filtre=ascenseurs', icone: 'ascenseur' },
];

function AccesRapide() {
  return (
    <section className="section" aria-labelledby="titre-acces">
      <h2 id="titre-acces">Accès rapide</h2>
      <ul className="acces-rapide">
        {raccourcis.map((r) => (
          <li key={r.libelle}>
            <Link to={r.lien} className="tuile">
              <Icon nom={r.icone} taille={26} />
              {r.libelle}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- 4. Station proche ---------- */
function StationProche() {
  const station = trouverStation(stationProcheId);
  if (!station) return null;

  return (
    <section className="section" aria-labelledby="titre-station">
      <h2 id="titre-station">Station proche</h2>

      <div className="carte station">
        <div className="station__entete">
          <span className="icone-ronde">
            <Icon nom="position" taille={20} />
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
