import { Link } from 'react-router-dom';
import { alertes, alertesDeLaLigne, estEnCours } from '../data/alertes';
import { lignesFavorites, nomCourt } from '../data/lignes';
import type { Alerte, Etat } from '../data/types';
import { EtatIcone, EtatTag, texteCourtAlerte, texteEtatAlerte } from '../components/EtatTag';
import { Icon, type NomIcone } from '../components/Icon';
import { LigneBadge } from '../components/LigneBadge';
import { PageTitre } from '../components/PageTitre';

/*
  ÉCRAN ACCUEIL — reproduit la maquette (docs/maquette.webp) :
  1. « Trafic en temps réel » : état global + lignes favorites perturbées
  2. « Mes lignes favorites »
  3. « Accès rapide » (4 tuiles)
*/
export function Accueil() {
  return (
    <>
      <PageTitre titre="Bonjour !" sousTitre="Préparez votre trajet et restez informé en temps réel." />
      <Trafic />
      <LignesFavorites />
      <AccesRapide />
    </>
  );
}

/** Alertes de TRAFIC en cours (on laisse les ascenseurs et les alertes de ce soir de côté). */
const alertesTrafic = alertes.filter((a) => a.type !== 'ascenseur' && a.etat !== 'ok' && estEnCours(a));

/** Alerte de trafic la plus importante d'une ligne. */
function alertePrincipale(ligneId: string): Alerte | undefined {
  const priorite = { perturbe: 0, incertain: 1, ok: 2 };
  return alertesDeLaLigne(ligneId)
    .filter((a) => alertesTrafic.includes(a))
    .sort((a, b) => priorite[a.etat] - priorite[b.etat])[0];
}

/* ---------- 1. Trafic en temps réel ---------- */
function Trafic() {
  // Les lignes favorites touchées ont chacune leur ligne ; le reste du réseau est résumé en haut.
  const alertesFavoris = lignesFavorites.map(alertePrincipale).filter((a): a is Alerte => a !== undefined);
  const autres = alertesTrafic.filter((a) => !a.lignes.some((id) => lignesFavorites.includes(id)));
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
  return (
    <section className="section" aria-labelledby="titre-favoris">
      <div className="section__entete">
        <h2 id="titre-favoris">Mes lignes favorites</h2>
        <Link to="/alertes?filtre=mes-lignes" className="lien">
          Voir tout
        </Link>
      </div>

      <ul className="carte liste-favoris">
        {lignesFavorites.map((ligneId) => {
          const alerte = alertePrincipale(ligneId);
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
    </section>
  );
}

/* ---------- 3. Accès rapide ---------- */
const raccourcis: { libelle: string; lien: string; icone: NomIcone }[] = [
  { libelle: 'Itinéraire', lien: '/trajets', icone: 'position' },
  { libelle: 'Carte', lien: '/trajets', icone: 'carte' },
  { libelle: 'Alertes', lien: '/alertes', icone: 'danger' },
  { libelle: 'Accessible', lien: '/trajets?sans-escalier=1', icone: 'accessible' },
];

function AccesRapide() {
  return (
    <section className="section" aria-labelledby="titre-acces">
      <h2 id="titre-acces">Accès rapide</h2>
      <ul className="acces-rapide">
        {raccourcis.map((r) => (
          <li key={r.libelle}>
            <Link to={r.lien} className="tuile">
              <Icon nom={r.icone} taille={30} />
              {r.libelle}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
