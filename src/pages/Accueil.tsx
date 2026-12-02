import { Link } from 'react-router-dom';
import { alerteTraficDeLaLigne, alertesTraficEnCours } from '../data/alertes';
import { nomCourt } from '../data/lignes';
import { usePreferences } from '../preferences/Preferences';
import type { Alerte, Etat } from '../data/types';
import { EtatIcone, EtatTag, texteCourtAlerte, texteEtatAlerte } from '../components/EtatTag';
import { Icon } from '../components/Icon';
import { LigneBadge } from '../components/LigneBadge';
import { PageTitre } from '../components/PageTitre';

/*
  ÉCRAN ACCUEIL — reproduit la maquette (docs/maquette.webp) :
  1. « Trafic en temps réel » : état global + lignes favorites perturbées
  2. « Mes lignes favorites »
*/
export function Accueil() {
  return (
    <>
      <PageTitre titre="Bonjour !" sousTitre="Préparez votre trajet et restez informé en temps réel." />
      <Trafic />
      <LignesFavorites />

      {/* Signaler un problème (sprint 4) : ouvre le formulaire de signalement */}
      <Link to="/signaler" className="bouton bouton--doux bouton--large">
        <Icon nom="appareil" taille={22} />
        Signaler un problème
      </Link>
    </>
  );
}

/* ---------- 1. Trafic en temps réel ---------- */
function Trafic() {
  const { favoris } = usePreferences().preferences;

  // Les lignes favorites touchées ont chacune leur ligne ; le reste du réseau est résumé en haut.
  const alertesFavoris = [
    ...new Set(favoris.map(alerteTraficDeLaLigne).filter((a): a is Alerte => a !== undefined)),
  ];
  const autres = alertesTraficEnCours().filter((a) => !a.lignes.some((id) => favoris.includes(id)));
  const etatGlobal: Etat = autres.some((a) => a.etat === 'perturbe') ? 'perturbe' : autres.length > 0 ? 'incertain' : 'ok';
  const texteGlobal = { ok: 'Trafic global fluide', incertain: 'Trafic global à surveiller', perturbe: 'Trafic global perturbé' }[
    etatGlobal
  ];

  return (
    <section className="carte carte--section" aria-labelledby="titre-trafic">
      <h2 id="titre-trafic">Trafic en temps réel</h2>
      <ul className="pile">
        <li>
          <Link to="/alertes" className="ligne-etat">
            <EtatIcone etat={etatGlobal} />
            <span className="ligne-etat__texte">
              <span className="ligne-etat__titre">{texteGlobal}</span>
            </span>
            <Icon nom="chevron" taille={20} />
          </Link>
        </li>
        {alertesFavoris.map((alerte) => (
          <li key={alerte.id}>
            <Link to={`/alertes/${alerte.id}`} className="ligne-etat">
              <EtatIcone etat={alerte.etat} />
              <span className="ligne-etat__texte">
                <span className="ligne-etat__haut">
                  <span className="ligne-etat__titre">{alerte.lignes.map(nomCourt).join(', ')}</span>
                  <EtatTag etat={alerte.etat} texte={texteEtatAlerte(alerte)} texteCourt={texteCourtAlerte(alerte)} sansIcone />
                </span>
                <span className="ligne-etat__texte-secondaire">{alerte.resume}</span>
              </span>
              <Icon nom="chevron" taille={20} />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- 2. Lignes favorites ---------- */
function LignesFavorites() {
  const { favoris } = usePreferences().preferences;

  return (
    <section className="section" aria-labelledby="titre-favoris">
      <div className="section__entete">
        <h2 id="titre-favoris">Mes lignes favorites</h2>
        <Link to="/profil" className="lien">
          Voir tout
        </Link>
      </div>

      {favoris.length === 0 ? (
        <p className="carte vide">
          Aucune ligne favorite pour l’instant.{' '}
          <Link to="/profil" className="lien">
            Ajouter une ligne
          </Link>
        </p>
      ) : (
      <ul className="carte liste-favoris">
        {favoris.map((ligneId) => {
          const alerte = alerteTraficDeLaLigne(ligneId);
          return (
            <li key={ligneId} className="favori">
              <LigneBadge ligneId={ligneId} />
              <span className="favori__nom" aria-hidden="true">
                {nomCourt(ligneId)}
              </span>
              {alerte ? (
                <EtatTag etat={alerte.etat} texte={texteEtatAlerte(alerte)} texteCourt={texteCourtAlerte(alerte)} />
              ) : (
                <EtatTag etat="ok" texte="Trafic normal" texteCourt="À l’heure" />
              )}
              <span className="favori__etoile" aria-hidden="true">
                <Icon nom="etoile" taille={22} plein />
              </span>
            </li>
          );
        })}
      </ul>
      )}
    </section>
  );
}

