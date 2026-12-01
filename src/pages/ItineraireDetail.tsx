import { Link, useLocation, useParams } from 'react-router-dom';
import {
  ajouterMinutes,
  alerteTrafic,
  alertesDeLItineraire,
  bilanAcces,
  dureeTotale,
  heureDepartDemo,
  minutesDeMarche,
  nombreChangements,
  retardEstime,
  trouverItineraire,
} from '../data/itineraires';
import { trouverLigne } from '../data/lignes';
import { trouverStation } from '../data/stations';
import type { Acces, Etape } from '../data/types';
import { EtatTag, texteEtatAlerte, texteEtatAscenseur } from '../components/EtatTag';
import { Icon } from '../components/Icon';
import { LigneBadge } from '../components/LigneBadge';
import { PageTitre } from '../components/PageTitre';
import { CarteTrajet } from '../components/CarteTrajet';
import { TagAcces } from '../components/TagAcces';

/*
  DÉTAIL D'UN ITINÉRAIRE (adresse : /trajets/i1, /trajets/i2…)
  On garde la fin de l'adresse (?de=…&sans-escalier=1…) pour que « Retour » ramène à la même recherche.
*/
export function ItineraireDetail() {
  const { id } = useParams();
  const { search } = useLocation();
  const it = id ? trouverItineraire(id) : undefined;

  const lienRetour = (
    <Link to={`/trajets${search}`} className="lien-retour">
      <Icon nom="retour" taille={20} />
      Retour aux trajets
    </Link>
  );

  if (!it) {
    return (
      <>
        {lienRetour}
        <PageTitre titre="Itinéraire introuvable" sousTitre="Cet itinéraire n’existe pas." />
      </>
    );
  }

  const depart = trouverStation(it.departId);
  const arrivee = trouverStation(it.arriveeId);
  const duree = dureeTotale(it);
  const retard = retardEstime(it);
  const changements = nombreChangements(it);
  const trafic = alerteTrafic(it);
  const acces = bilanAcces(it);
  const alertesLiees = alertesDeLItineraire(it);

  return (
    <>
      {lienRetour}
      <PageTitre titre={it.nom} sousTitre={`${depart?.nom ?? ''} → ${arrivee?.nom ?? ''}`} />

      {/* ----- Résumé ----- */}
      <div className="carte detail">
        <div className="etiquettes">
          {trafic ? (
            <EtatTag etat={trafic.etat} texte={texteEtatAlerte(trafic)} />
          ) : (
            <EtatTag etat="ok" texte="Trafic normal" />
          )}
          <TagAcces bilan={acces} />
        </div>

        <dl className="trajet__horaires">
          <div>
            <dt>Départ</dt>
            <dd>{heureDepartDemo}</dd>
          </div>
          <div>
            <dt>Arrivée estimée</dt>
            <dd>{ajouterMinutes(heureDepartDemo, duree)}</dd>
          </div>
        </dl>

        <dl className="infos">
          <div>
            <dt>Durée</dt>
            <dd>
              {duree} min{retard > 0 && ` (dont +${retard} min de retard)`}
            </dd>
          </div>
          <div>
            <dt>Changements</dt>
            <dd>{changements === 0 ? 'Aucun' : changements}</dd>
          </div>
          <div>
            <dt>Marche</dt>
            <dd>{minutesDeMarche(it)} min</dd>
          </div>
        </dl>

        {acces.raisons.length > 0 && (
          <div>
            <p>
              <strong>{acces.possible ? 'À savoir :' : 'Pas possible sans escalier :'}</strong>
            </p>
            <ul className="conseils">
              {acces.raisons.map((raison) => (
                <li key={raison}>{raison}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <CarteTrajet itineraire={it} />

      {/* ----- Étapes ----- */}
      <section className="section" aria-labelledby="titre-etapes">
        <h2 id="titre-etapes">Étapes</h2>
        <ol className="carte etapes">
          {it.etapes.map((etape, index) => (
            <li key={index} className="etape">
              <EtapeContenu etape={etape} />
            </li>
          ))}
          <li className="etape etape--fin">
            <span className="etape__icone">
              <Icon nom="position" taille={20} />
            </span>
            <div className="etape__corps">
              <p className="etape__titre">Arrivée à {arrivee?.nom}</p>
            </div>
          </li>
        </ol>
      </section>

      {/* ----- Alertes liées ----- */}
      {alertesLiees.length > 0 && (
        <section className="section" aria-labelledby="titre-alertes-liees">
          <h2 id="titre-alertes-liees">Alertes sur ce trajet</h2>
          <ul className="liste-carte">
            {alertesLiees.map((alerte) => (
              <li key={alerte.id}>
                <Link to={`/alertes/${alerte.id}`} className="rangee">
                  <span className="rangee__texte">
                    <span className="rangee__titre">{alerte.titre}</span>
                    <EtatTag etat={alerte.etat} texte={texteEtatAlerte(alerte)} />
                  </span>
                  <span className="rangee__chevron">
                    <Icon nom="chevron" taille={20} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

/* ---------- Une étape ---------- */
function EtapeContenu({ etape }: { etape: Etape }) {
  if (etape.type === 'marche') {
    return (
      <>
        <span className="etape__icone">
          <Icon nom="marche" taille={20} />
        </span>
        <div className="etape__corps">
          <p className="etape__titre">{etape.texte}</p>
          <p className="note">À pied · {etape.duree} min</p>
          <ListeAcces acces={etape.acces} />
        </div>
      </>
    );
  }

  const ligne = trouverLigne(etape.ligneId);
  return (
    <>
      <span className="etape__icone">
        <LigneBadge ligneId={etape.ligneId} />
      </span>
      <div className="etape__corps">
        <p className="etape__titre">
          {etape.de} → {etape.vers}
        </p>
        <p className="note">
          {ligne?.nom}, direction {etape.direction} · {etape.arrets} arrêts · {etape.duree} min
        </p>
        <ListeAcces acces={etape.acces} />
      </div>
    </>
  );
}

/* ---------- Ascenseurs, escaliers… d'une étape ---------- */
function ListeAcces({ acces }: { acces?: Acces[] }) {
  if (!acces || acces.length === 0) return null;

  return (
    <ul className="acces" aria-label="Accès">
      {acces.map((a, index) => {
        if (a.type === 'escalier') {
          return (
            <li key={index}>
              <span className="etat etat--neutre">
                <Icon nom="escalier" taille={16} />
                Escaliers
              </span>
              <span>À {a.lieu}</span>
            </li>
          );
        }
        if (a.type === 'plain-pied') {
          return (
            <li key={index}>
              <EtatTag etat="ok" texte="Sans escalier" />
              <span>{a.texte}</span>
            </li>
          );
        }
        // Ascenseur : on lit son état dans stations.ts (une seule source de vérité).
        const station = trouverStation(a.stationId);
        const ascenseur = station?.ascenseurs.find((asc) => asc.id === a.ascenseurId);
        if (!station || !ascenseur) return null;
        return (
          <li key={index}>
            <EtatTag etat={ascenseur.etat} texte={texteEtatAscenseur(ascenseur.etat)} />
            <span>
              Ascenseur {station.nom} : {ascenseur.nom}
              {ascenseur.etat !== 'ok' && <span className="note ascenseur__detail">{ascenseur.detail}</span>}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
