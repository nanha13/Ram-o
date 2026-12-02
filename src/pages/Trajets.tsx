import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { titreCourt, trouverAlerte } from '../data/alertes';
import {
  ajouterMinutes,
  alerteTrafic,
  bilanAcces,
  dureeTotale,
  estTouchePar,
  heureDepartDemo,
  lignesDeLItineraire,
  minutesDeMarche,
  rechercherItineraires,
} from '../data/itineraires';
import { stations } from '../data/stations';
import type { Alerte, Itineraire } from '../data/types';
import { EtatIcone, EtatTag, texteCourtAlerte, texteEtatAlerte } from '../components/EtatTag';
import { Icon } from '../components/Icon';
import { LigneBadge } from '../components/LigneBadge';
import { PageTitre } from '../components/PageTitre';
import { CarteTrajet } from '../components/CarteTrajet';
import { TagAcces } from '../components/TagAcces';
import { usePreferences } from '../preferences/Preferences';

/*
  ÉCRAN TRAJETS (« Itinéraire » sur la maquette) : itinéraires alternatifs, dont trajets sans escalier.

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
  // « Accessible » : choisi dans l'adresse (1 = oui, 0 = non), sinon on suit « J'évite les escaliers » du Profil.
  const { eviteEscaliers } = usePreferences().preferences;
  const choixAdresse = parametres.get('sans-escalier');
  const sansEscalier = choixAdresse === null ? eviteEscaliers : choixAdresse === '1';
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

  // 2. Avec « Accessible » (sans escalier), on sépare ceux qui sont possibles de ceux qu'on masque.
  const affiches = sansEscalier ? trouves.filter((it) => bilanAcces(it).possible) : trouves;
  const masques = sansEscalier ? trouves.filter((it) => !bilanAcces(it).possible) : [];

  // 3. Étiquettes de la maquette : « Trajet recommandé » (le 1er)
  //    et « Alternative accessible » (le 1er faisable sans escalier, s'il n'est pas déjà le 1er).
  const recommande = affiches[0];
  const alternative = affiches.find((it) => bilanAcces(it).possible);

  const memeStation = departId === arriveeId;

  return (
    <>
      <PageTitre titre="Trajets" sousTitre="Trouvez un itinéraire, avec ou sans escalier." />

      {alerte && <BandeauAlerte alerte={alerte} onFermer={() => changer('alerte', null)} />}

      {/* ----- Recherche ----- */}
      <form className="recherche" onSubmit={(e) => e.preventDefault()} aria-label="Rechercher un itinéraire">
        <div className="recherche__champs">
          <div className="recherche__liste">
            <div className="champ">
              <span className="repere repere--depart" aria-hidden="true" />
              <label htmlFor="depart" className="visually-hidden">
                Départ
              </label>
              <select id="depart" value={departId} onChange={(e) => changer('de', e.target.value)}>
                {stationsTriees.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nom}
                  </option>
                ))}
              </select>
            </div>
            <div className="champ">
              <span className="repere repere--arrivee" aria-hidden="true">
                <Icon nom="position" taille={20} plein />
              </span>
              <label htmlFor="arrivee" className="visually-hidden">
                Arrivée
              </label>
              <select id="arrivee" value={arriveeId} onChange={(e) => changer('vers', e.target.value)}>
                {stationsTriees.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nom}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Bouton avec une icône seule : il a donc un label pour les lecteurs d'écran */}
          <button type="button" className="bouton-icone" onClick={inverser} aria-label="Inverser le départ et l’arrivée">
            <Icon nom="inverser" taille={22} />
          </button>
        </div>

        {/* Choix du type de trajet (aria-pressed = bouton enfoncé ou non) */}
        <div className="filtres" role="group" aria-label="Type de trajet">
          <button
            type="button"
            className="filtre"
            aria-pressed={!sansEscalier}
            onClick={() => changer('sans-escalier', '0')}
          >
            <Icon nom="train" taille={18} />
            Tous les trajets
          </button>
          <button
            type="button"
            className="filtre"
            aria-pressed={sansEscalier}
            onClick={() => changer('sans-escalier', '1')}
          >
            <Icon nom="accessible" taille={18} />
            Accessible
          </button>
        </div>
      </form>

      {/* ----- Résultats ----- */}
      <section className="section" aria-labelledby="titre-resultats">
        <h2 id="titre-resultats" className="visually-hidden">
          Itinéraires proposés
        </h2>

        {/* role="status" : le lecteur d'écran annonce le nombre de résultats à chaque changement */}
        <p className="visually-hidden" role="status">
          {memeStation
            ? 'Le départ et l’arrivée sont identiques.'
            : `${affiches.length} itinéraire${affiches.length > 1 ? 's' : ''}${sansEscalier ? ' sans escalier' : ''}`}
        </p>

        {memeStation ? (
          <p className="carte vide">Le départ et l’arrivée sont identiques.</p>
        ) : trouves.length === 0 ? (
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
                {/* Carte interactive du trajet recommandé, sur toute la largeur */}
                <CarteTrajet itineraire={recommande} pleineLargeur />

                <ul className="liste-cartes">
                  {affiches.map((it) => (
                    <li key={it.id}>
                      <CarteItineraire
                        itineraire={it}
                        lien={`/trajets/${it.id}${location.search}`}
                        touche={alerte ? estTouchePar(it, alerte) : false}
                        type={it === recommande ? 'recommande' : it === alternative ? 'accessible' : 'autre'}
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
    <div className="carte bandeau-alerte">
      <div className="ligne-etat ligne-etat--plate">
        <EtatIcone etat={alerte.etat} />
        <span className="ligne-etat__texte">
          <span className="ligne-etat__haut">
            <span className="ligne-etat__titre">Trajets qui évitent</span>
            <EtatTag etat={alerte.etat} texte={texteEtatAlerte(alerte)} texteCourt={texteCourtAlerte(alerte)} sansIcone />
          </span>
          <span className="ligne-etat__texte-secondaire">{titreCourt(alerte)}</span>
        </span>
      </div>
      <div className="actions">
        <Link to={`/alertes/${alerte.id}`} className="bouton bouton--secondaire">
          Voir l’alerte
        </Link>
        <button type="button" className="bouton bouton--secondaire" onClick={onFermer}>
          Ignorer l’alerte
        </button>
      </div>
    </div>
  );
}

/* ---------- Carte d'un itinéraire (maquette : « Trajet recommandé », « Alternative accessible ») ---------- */
interface CarteItineraireProps {
  itineraire: Itineraire;
  lien: string;
  touche: boolean; // vrai si l'itinéraire passe par l'alerte du bandeau
  type: 'recommande' | 'accessible' | 'autre';
}

function CarteItineraire({ itineraire: it, lien, touche, type }: CarteItineraireProps) {
  const duree = dureeTotale(it);
  const marche = minutesDeMarche(it);
  const trafic = alerteTrafic(it);
  const acces = bilanAcces(it);

  const etiquette = { recommande: 'Trajet recommandé', accessible: 'Alternative accessible', autre: it.nom }[type];
  const classes = ['carte', 'itineraire'];
  if (type === 'accessible') classes.push('itineraire--accessible');
  if (touche) classes.push('itineraire--touche');

  return (
    <Link to={lien} className={classes.join(' ')}>
      <span className="itineraire__icone">
        <Icon nom={type === 'accessible' ? 'accessible' : 'trajets'} taille={28} />
      </span>
      <div className="itineraire__corps">
        <p className="itineraire__etiquette">{etiquette}</p>
        <div className="itineraire__haut">
          <p className="itineraire__duree">{duree} min</p>
          {type === 'accessible' && <TagAcces bilan={acces} />}
          {trafic && (
            <EtatTag etat={trafic.etat} texte={texteEtatAlerte(trafic)} texteCourt={texteCourtAlerte(trafic)} />
          )}
        </div>
        {type !== 'autre' && <p className="note">{it.nom} · arrivée {ajouterMinutes(heureDepartDemo, duree)}</p>}
        {type === 'autre' && <p className="note">Arrivée {ajouterMinutes(heureDepartDemo, duree)}</p>}

        <p className="itineraire__chiffres">
          <span>
            <Icon nom="train" taille={20} />
            {lignesDeLItineraire(it).map((id) => (
              <LigneBadge key={id} ligneId={id} />
            ))}
            {duree - marche} min
          </span>
          <span className="itineraire__separateur" aria-hidden="true" />
          <span>
            <Icon nom="marche" taille={20} />
            {marche} min<span className="visually-hidden"> à pied</span>
          </span>
        </p>

        {type !== 'accessible' && !acces.possible && (
          <p className="note">
            <TagAcces bilan={acces} />
          </p>
        )}
        {touche && (
          <p className="itineraire__avertissement">
            <Icon nom="danger" taille={16} />
            Passe par l’alerte en cours
          </p>
        )}
      </div>
      <Icon nom="chevron" taille={20} />
    </Link>
  );
}

/* ---------- Itinéraires masqués par le choix « Accessible » ---------- */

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
