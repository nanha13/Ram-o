import { Link, useLocation, useParams } from 'react-router-dom';
import { dateEtape, dateLisible, ETAPES, lieuDe, statutDe, type Statut } from '../data/signalements';
import { EtatTag } from '../components/EtatTag';
import { Icon } from '../components/Icon';
import { PageTitre } from '../components/PageTitre';
import { useSignalements } from '../preferences/Signalements';

/*
  SUIVI DES SIGNALEMENTS (sprint 4)
  - /profil/signalements : la liste (photo, station, description, date, état)
  - /profil/signalements/:id : le détail, avec la frise Envoyé → Pris en charge → Résolu
  L'état avance tout seul avec le temps (voir src/data/signalements.ts).
*/

/** Pastille d'état : toujours une icône + un texte. */
function PastilleStatut({ statut }: { statut: Statut }) {
  if (statut === 'resolu') return <EtatTag etat="ok" texte="Résolu" />;
  if (statut === 'pris-en-charge') return <EtatTag etat="incertain" texte="Pris en charge" />;
  return (
    <span className="etat etat--neutre">
      <Icon nom="envoyer" taille={16} />
      Envoyé
    </span>
  );
}

/* ---------- La liste ---------- */
export function MesSignalements() {
  const { signalements, maintenant } = useSignalements();

  return (
    <>
      <Link to="/profil" className="lien-retour">
        <Icon nom="retour" taille={20} />
        Profil
      </Link>
      <PageTitre titre="Mes signalements" sousTitre="Les problèmes que vous avez signalés et leur suivi." />

      {signalements.length === 0 ? (
        <p className="carte vide">Vous n’avez encore rien signalé.</p>
      ) : (
        <ul className="liste-cartes">
          {signalements.map((s) => (
            <li key={s.id}>
              <Link to={`/profil/signalements/${s.id}`} className="carte signalement-carte">
                {s.photos[0] ? (
                  <img src={s.photos[0]} alt="" className="signalement-carte__photo" />
                ) : (
                  <span className="signalement-carte__photo signalement-carte__photo--vide" aria-hidden="true">
                    <Icon nom="appareil" taille={26} />
                  </span>
                )}
                <span className="signalement-carte__corps">
                  <span className="signalement-carte__haut">
                    <span className="signalement-carte__lieu">{lieuDe(s)}</span>
                  </span>
                  <span className="signalement-carte__texte">{s.description}</span>
                  <span className="signalement-carte__bas">
                    <PastilleStatut statut={statutDe(s, maintenant)} />
                    <span className="note">{dateLisible(s.creeLe)}</span>
                  </span>
                </span>
                <Icon nom="chevron" taille={20} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

/* ---------- Le détail ---------- */
export function SignalementDetail() {
  const { id } = useParams();
  const { state } = useLocation();
  const { signalements, maintenant } = useSignalements();
  const s = signalements.find((x) => x.id === id);

  const lienRetour = (
    <Link to="/profil/signalements" className="lien-retour">
      <Icon nom="retour" taille={20} />
      Mes signalements
    </Link>
  );

  if (!s) {
    return (
      <>
        {lienRetour}
        <PageTitre titre="Signalement introuvable" />
      </>
    );
  }

  const statut = statutDe(s, maintenant);
  const rangActuel = ETAPES.findIndex((e) => e.statut === statut);

  return (
    <>
      {lienRetour}
      <PageTitre titre="Mon signalement" sousTitre={lieuDe(s)} />

      {/* Juste après « Publier » : message de confirmation (annoncé par le lecteur d'écran) */}
      {(state as { nouveau?: boolean } | null)?.nouveau && (
        <p className="carte confirmation-envoi" role="status">
          <Icon nom="valide" taille={24} />
          Merci ! Votre signalement a bien été envoyé.
        </p>
      )}

      <div className="carte detail">
        <div className="alerte-resume__haut">
          <PastilleStatut statut={statut} />
          <span className="note">{dateLisible(s.creeLe)}</span>
        </div>
        <p>{s.description}</p>
        {s.photos.length > 0 && (
          <ul className="photos photos--detail">
            {s.photos.map((photo, index) => (
              <li key={index} className="photos__case">
                <img src={photo} alt={`Photo ${index + 1} du signalement`} className="photos__image" />
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Frise de suivi */}
      <section className="section" aria-labelledby="titre-suivi">
        <h2 id="titre-suivi">Suivi</h2>
        <ol className="carte frise">
          {ETAPES.map((etape, index) => {
            const faite = index <= rangActuel;
            return (
              <li
                key={etape.statut}
                className={`frise__etape${faite ? ' frise__etape--faite' : ''}${index === rangActuel ? ' frise__etape--actuelle' : ''}`}
                aria-current={index === rangActuel ? 'step' : undefined}
              >
                <span className="frise__puce" aria-hidden="true">
                  {faite && <Icon nom="valide" taille={22} />}
                </span>
                <span className="frise__texte">
                  <span className="frise__titre">
                    {etape.libelle}
                    <span className="visually-hidden">{faite ? ' : étape franchie' : ' : à venir'}</span>
                  </span>
                  <span className="frise__detail">
                    {faite
                      ? `${etape.detail} ${dateLisible(dateEtape(s, etape.statut))}`
                      : 'À venir'}
                  </span>
                </span>
              </li>
            );
          })}
        </ol>
      </section>
    </>
  );
}
