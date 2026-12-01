import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { trouverAlerte } from '../data/alertes';
import {
  ajouterMinutes,
  alerteTrafic,
  bilanAcces,
  dureeTotale,
  estTouchePar,
  heureDepartDemo,
  lignesDeLItineraire,
  minutesDeMarche,
  nombreChangements,
  rechercherItineraires,
} from '../data/itineraires';
import { stations } from '../data/stations';
import type { Alerte, Itineraire } from '../data/types';
import { EtatTag, texteEtatAlerte } from '../components/EtatTag';
import { Icon } from '../components/Icon';
import { LigneBadges } from '../components/LigneBadge';
import { PageTitre } from '../components/PageTitre';
import { PlanTrajet } from '../components/PlanTrajet';
import { TagAcces } from '../components/TagAcces';

/*
  ÉCRAN TRAJETS : itinéraires alternatifs, dont trajets sans escalier.

  Tous les choix sont rangés dans l'adresse, par exemple :
    /trajets?de=denfert&vers=strasbourg-sd&sans-escalier=1&alerte=a1
  Ainsi, en revenant du détail d'un itinéraire, on retrouve exactement la même recherche.
*/

const DEPART_PAR_DEFAUT = 'denfert';
const ARRIVEE_PAR_DEFAUT = 'strasbourg-sd';

// Stations proposées dans les listes, par ordre alphabétique.
const stationsTriees = [...stations].sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));

export function Trajets() {
  const [parametres, setParametres] = useSearchParams();
  const location = useLocation();

  const departId = parametres.get('de') ?? DEPART_PAR_DEFAUT;
  const arriveeId = parametres.get('vers') ?? ARRIVEE_PAR_DEFAUT;
  const sansEscalier = parametres.get('sans-escalier') === '1';
  const alerteId = parametres.get('alerte');
  const alerte = alerteId ? trouverAlerte(alerteId) : undefined;

  /** Change une valeur de l'adresse sans toucher aux autres. */
  function changer(cle: string, valeur: string | null) {
    const nouveaux = new URLSearchParams(parametres);
    if (valeur === null) nouveaux.delete(cle);
    else nouveaux.set(cle, valeur);
    setParametres(nouveaux, { replace: true });
  }

  /** Échange le départ et l'arrivée. */
  function inverser() {
    const nouveaux = new URLSearchParams(parametres);
    nouveaux.set('de', arriveeId);
    nouveaux.set('vers', departId);
    setParametres(nouveaux, { replace: true });
  }

  // 1. On cherche les itinéraires, puis on les trie :
  //    ceux qui évitent l'alerte d'abord, puis du plus rapide au plus lent.
  const trouves = rechercherItineraires(departId, arriveeId).sort((a, b) => {
    if (alerte) {
      const diff = Number(estTouchePar(a, alerte)) - Number(estTouchePar(b, alerte));
      if (diff !== 0) return diff;
    }
    return dureeTotale(a) - dureeTotale(b);
  });

  // 2. Avec « Sans escalier », on sépare ceux qui sont possibles de ceux qu'on masque.
  const affiches = sansEscalier ? trouves.filter((it) => bilanAcces(it).possible) : trouves;
  const masques = sansEscalier ? trouves.filter((it) => !bilanAcces(it).possible) : [];

  const memeStation = departId === arriveeId;

  // 3. Étiquettes de la maquette : « Trajet recommandé » (le 1er)
  //    et « Alternative accessible » (le 1er faisable sans escalier, s'il n'est pas déjà le 1er).
  const recommande = affiches[0];
  const alternative = affiches.find((it) => bilanAcces(it).possible);
  function etiquetteDe(it: Itineraire): string | undefined {
    if (it === recommande) return 'Trajet recommandé';
    if (it === alternative) return 'Alternative accessible';
    return undefined;
  }

  return (
    <>
      <PageTitre titre="Trajets" sousTitre="Itinéraires alternatifs, dont trajets sans escalier." />

      {alerte && <BandeauAlerte alerte={alerte} onFermer={() => changer('alerte', null)} />}

      {/* ----- Recherche ----- */}
      <form className="carte recherche" onSubmit={(e) => e.preventDefault()} aria-label="Rechercher un trajet">
        <div className="recherche__champs">
          <div className="recherche__liste">
            <div className="champ champ--repere">
              <label htmlFor="depart">Départ</label>
              <span className="repere repere--depart" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 16 16">
                  <circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" strokeWidth="3" />
                </svg>
              </span>
              <select id="depart" value={departId} onChange={(e) => changer('de', e.target.value)}>
                {stationsTriees.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nom}
                  </option>
                ))}
              </select>
            </div>
            <div className="champ champ--repere">
              <label htmlFor="arrivee">Arrivée</label>
              <span className="repere repere--arrivee" aria-hidden="true">
                <Icon nom="position" taille={20} />
              </span>
              <select id="arrivee" value={arriveeId} onChange={(e) => changer('vers', e.target.value)}>
                {stationsTriees.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nom}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Inverser départ et arrivée (bouton avec icône seule : il a donc un label) */}
          <button type="button" className="bouton-icone" onClick={inverser} aria-label="Inverser le départ et l’arrivée">
            <Icon nom="inverser" taille={20} />
          </button>
        </div>

        <label className="interrupteur">
          <span className="interrupteur__texte">
            <Icon nom="accessible" taille={20} />
            <span>
              Sans escalier
              <span className="note interrupteur__aide">Uniquement des trajets avec ascenseurs ou de plain-pied</span>
            </span>
          </span>
          <input
            type="checkbox"
            role="switch"
            checked={sansEscalier}
            onChange={(e) => changer('sans-escalier', e.target.checked ? '1' : null)}
          />
        </label>
      </form>

      {/* ----- Résultats ----- */}
      <section className="section" aria-labelledby="titre-resultats">
        <h2 id="titre-resultats">Itinéraires proposés</h2>

        {/* role="status" : le lecteur d'écran annonce le nombre de résultats à chaque changement */}
        <p className="compteur" role="status">
          {memeStation
            ? 'Le départ et l’arrivée sont identiques.'
            : `${affiches.length} itinéraire${affiches.length > 1 ? 's' : ''}${sansEscalier ? ' sans escalier' : ''}`}
        </p>

        {memeStation ? null : trouves.length === 0 ? (
          <div className="carte vide">
            <p>Pas d’itinéraire de démonstration pour ce trajet.</p>
            <p>Essayez Denfert-Rochereau → Strasbourg-Saint-Denis.</p>
            <button
              type="button"
              className="bouton bouton--secondaire"
              onClick={() => {
                const nouveaux = new URLSearchParams(parametres);
                nouveaux.set('de', DEPART_PAR_DEFAUT);
                nouveaux.set('vers', ARRIVEE_PAR_DEFAUT);
                setParametres(nouveaux, { replace: true });
              }}
            >
              Revenir au trajet de démonstration
            </button>
          </div>
        ) : (
          <>
            {affiches.length === 0 ? (
              <p className="carte vide">Aucun itinéraire sans escalier n’est possible pour le moment.</p>
            ) : (
              <>
                {/* Plan dessiné du trajet recommandé (le premier de la liste) */}
                <PlanTrajet itineraire={affiches[0]} />

                <ul className="liste-alertes">
                  {affiches.map((it) => (
                    <li key={it.id}>
                      <CarteItineraire
                        itineraire={it}
                        lien={`/trajets/${it.id}${location.search}`}
                        touche={alerte ? estTouchePar(it, alerte) : false}
                        etiquette={etiquetteDe(it)}
                      />
                    </li>
                  ))}
                </ul>
              </>
            )}

            {masques.length > 0 && <ItinerairesMasques masques={masques} />}
          </>
        )}
      </section>
    </>
  );
}

/* ---------- Bandeau : on cherche un trajet qui évite une alerte ---------- */
function BandeauAlerte({ alerte, onFermer }: { alerte: Alerte; onFermer: () => void }) {
  return (
    <div className="carte carte--alerte bandeau-alerte">
      <div className="alerte-resume__haut">
        <LigneBadges ligneIds={alerte.lignes} />
        <EtatTag etat={alerte.etat} texte={texteEtatAlerte(alerte)} />
      </div>
      <p>
        Trajets qui évitent : <strong>{alerte.titre}</strong>
      </p>
      <p className="note">Les itinéraires qui ne passent pas par cette alerte sont affichés en premier.</p>
      <div className="actions">
        <Link to={`/alertes/${alerte.id}`} className="bouton bouton--secondaire">
          Voir l’alerte
        </Link>
        <button type="button" className="bouton bouton--secondaire" onClick={onFermer}>
          Ne plus tenir compte de l’alerte
        </button>
      </div>
    </div>
  );
}

/* ---------- Carte d'un itinéraire ---------- */
interface CarteItineraireProps {
  itineraire: Itineraire;
  lien: string;
  touche: boolean;     // vrai si l'itinéraire passe par l'alerte du bandeau
  etiquette?: string;  // « Trajet recommandé » ou « Alternative accessible »
}

function CarteItineraire({ itineraire: it, lien, touche, etiquette }: CarteItineraireProps) {
  const duree = dureeTotale(it);
  const marche = minutesDeMarche(it);
  const changements = nombreChangements(it);
  const trafic = alerteTrafic(it);
  const acces = bilanAcces(it);
  const accessible = etiquette === 'Alternative accessible';

  const classes = ['carte', 'itineraire'];
  if (touche) classes.push('carte--alerte');
  else if (accessible) classes.push('carte--accent');

  return (
    <Link to={lien} className={classes.join(' ')}>
      <span className="icone-ronde">
        <Icon nom={accessible ? 'accessible' : 'trajets'} taille={20} />
      </span>
      <div className="alerte-resume__corps">
        {etiquette && <p className="itineraire__etiquette">{etiquette}</p>}
        <h3 className="itineraire__nom">{it.nom}</h3>
        <p className="itineraire__duree-grande">
          {duree} min
          <span className="note">arrivée {ajouterMinutes(heureDepartDemo, duree)}</span>
        </p>

        <div className="itineraire__chiffres">
          <LigneBadges ligneIds={lignesDeLItineraire(it)} />
          <span>
            <Icon nom="train" taille={16} />
            {duree - marche} min
          </span>
          <span>
            <Icon nom="marche" taille={16} />
            {marche} min à pied
          </span>
          <span className="note">
            {changements === 0 ? 'Direct' : `${changements} changement${changements > 1 ? 's' : ''}`}
          </span>
        </div>

        <div className="etiquettes">
          {trafic ? (
            <EtatTag etat={trafic.etat} texte={texteEtatAlerte(trafic)} />
          ) : (
            <EtatTag etat="ok" texte="Trafic normal" />
          )}
          <TagAcces bilan={acces} />
          {it.habituel && <span className="etat etat--neutre">Habituel</span>}
        </div>

        {touche && (
          <p className="itineraire__avertissement">
            <Icon nom="danger" taille={16} />
            Passe par l’alerte en cours
          </p>
        )}
      </div>
      <span className="rangee__chevron">
        <Icon nom="chevron" taille={20} />
      </span>
    </Link>
  );
}

/* ---------- Itinéraires masqués par le filtre « Sans escalier » ---------- */

/** « Escaliers à… » → « escaliers à… » (seulement la première lettre). */
function minusculeInitiale(texte: string): string {
  return texte.charAt(0).toLowerCase() + texte.slice(1);
}

function ItinerairesMasques({ masques }: { masques: Itineraire[] }) {
  const n = masques.length;
  return (
    <div className="carte masques">
      <p>
        <strong>
          {n} itinéraire{n > 1 ? 's' : ''} masqué{n > 1 ? 's' : ''}
        </strong>{' '}
        car impossible{n > 1 ? 's' : ''} sans escalier :
      </p>
      <ul className="conseils">
        {masques.map((it) => (
          <li key={it.id}>
            {it.nom} : {minusculeInitiale(bilanAcces(it).raisons.join(' ; '))}
          </li>
        ))}
      </ul>
    </div>
  );
}
