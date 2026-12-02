import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { alerteTraficDeLaLigne } from '../data/alertes';
import { lignes, nomCourt } from '../data/lignes';
import { Avatar, preparerPhoto } from '../components/Avatar';
import { Bientot } from '../components/Bientot';
import { EtatIcone, texteEtatAlerte } from '../components/EtatTag';
import { Icon } from '../components/Icon';
import { Interrupteur } from '../components/Interrupteur';
import { LigneBadge } from '../components/LigneBadge';
import { PageTitre } from '../components/PageTitre';
import { JOURS, JOURS_COMPLETS, usePreferences } from '../preferences/Preferences';

/*
  SOUS-ÉCRANS DU PROFIL (on y arrive en touchant une ligne de l'écran Profil) :
  /profil/modifier, /profil/voyage, /profil/favoris, /profil/notifications,
  /profil/affichage, /profil/confidentialite
  Tout est mémorisé dans le téléphone (voir src/preferences/Preferences.tsx).
*/

/* Cadre commun : lien « Profil » pour revenir, puis le titre de l'écran. */
function SousEcran({ titre, sousTitre, children }: { titre: string; sousTitre?: string; children: ReactNode }) {
  return (
    <>
      <Link to="/profil" className="lien-retour">
        <Icon nom="retour" taille={20} />
        Profil
      </Link>
      <PageTitre titre={titre} sousTitre={sousTitre} />
      {children}
    </>
  );
}

/* ---------- Modifier le profil : photo, nom, e-mail ---------- */
export function ProfilModifier() {
  const { preferences, changerProfil } = usePreferences();
  const navigate = useNavigate();
  const [nom, setNom] = useState(preferences.nom);
  const [email, setEmail] = useState(preferences.email);
  const [photo, setPhoto] = useState(preferences.photo);
  const [erreurPhoto, setErreurPhoto] = useState('');
  const champPhoto = useRef<HTMLInputElement>(null);

  async function choisirPhoto(fichier: File | undefined) {
    if (!fichier) return;
    try {
      setErreurPhoto('');
      setPhoto(await preparerPhoto(fichier));
    } catch {
      setErreurPhoto('Cette image n’a pas pu être utilisée. Essayez une autre photo.');
    }
  }

  function enregistrer(e: FormEvent) {
    e.preventDefault();
    changerProfil({ nom: nom.trim() || 'Voyageur', email: email.trim(), photo });
    navigate('/profil');
  }

  return (
    <SousEcran titre="Modifier mon profil">
      <form className="carte formulaire" onSubmit={enregistrer}>
        {/* Photo : celle du téléphone, ou le rond orange avec l'initiale */}
        <div className="formulaire__photo">
          <Avatar nom={nom} photo={photo} taille="grande" />
          <div className="formulaire__photo-boutons">
            {/* Sur iPhone, ce bouton propose « Photothèque » ou « Prendre une photo » */}
            <button type="button" className="bouton bouton--doux" onClick={() => champPhoto.current?.click()}>
              <Icon nom="appareil" taille={20} />
              {photo ? 'Changer la photo' : 'Ajouter une photo'}
            </button>
            {photo && (
              <button type="button" className="bouton bouton--secondaire" onClick={() => setPhoto(null)}>
                Retirer la photo
              </button>
            )}
          </div>
          <input
            ref={champPhoto}
            type="file"
            accept="image/*"
            className="visually-hidden"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(e) => choisirPhoto(e.target.files?.[0])}
          />
          {erreurPhoto && (
            <p className="formulaire__erreur" role="alert">
              {erreurPhoto}
            </p>
          )}
        </div>

        <div className="champ-texte">
          <label htmlFor="nom">Prénom et nom</label>
          <input id="nom" type="text" autoComplete="name" value={nom} onChange={(e) => setNom(e.target.value)} />
        </div>
        <div className="champ-texte">
          <label htmlFor="email">E-mail</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <button type="submit" className="bouton bouton--principal bouton--large">
          Enregistrer
        </button>
      </form>
    </SousEcran>
  );
}

/* ---------- Mon profil de voyage ---------- */
export function ProfilVoyage() {
  const { preferences, changerReglage } = usePreferences();
  return (
    <SousEcran titre="Mon profil de voyage" sousTitre="RAMÉO adapte les trajets proposés à vos besoins.">
      <div className="carte reglages">
        <Interrupteur
          libelle="J’évite les escaliers"
          description="L’écran Trajets affiche d’abord les itinéraires accessibles (ascenseurs, plain-pied)"
          actif={preferences.eviteEscaliers}
          onChange={(v) => changerReglage('eviteEscaliers', v)}
          icone={<Icon nom="accessible" taille={22} />}
        />
      </div>
    </SousEcran>
  );
}

/* ---------- Mes lignes favorites ---------- */
export function ProfilFavoris() {
  const { preferences, basculerFavori, basculerNotification } = usePreferences();
  const [ajoutOuvert, setAjoutOuvert] = useState(false);
  const autresLignes = lignes.filter((l) => !preferences.favoris.includes(l.id));

  return (
    <SousEcran titre="Mes lignes favorites" sousTitre="Suivez vos lignes et recevez des notifications personnalisées.">
      {preferences.favoris.length === 0 && <p className="carte vide">Aucune ligne favorite pour l’instant.</p>}

      <ul className="liste-cartes">
        {preferences.favoris.map((ligneId) => {
          const alerte = alerteTraficDeLaLigne(ligneId);
          const nom = nomCourt(ligneId);
          return (
            <li key={ligneId} className="carte ligne-favorite">
              {/* En-tête : pastille, nom, étoile */}
              <div className="ligne-favorite__entete">
                <LigneBadge ligneId={ligneId} />
                <h2 className="ligne-favorite__nom" aria-hidden="true">
                  {nom}
                </h2>
                <button
                  type="button"
                  className="bouton-icone ligne-favorite__etoile"
                  onClick={() => basculerFavori(ligneId)}
                  aria-label={`Retirer la ${nom} des favoris`}
                >
                  <Icon nom="etoile" taille={26} plein />
                </button>
              </div>

              {/* État de la ligne (lien vers l'alerte s'il y en a une) */}
              {alerte ? (
                <Link to={`/alertes/${alerte.id}`} className="ligne-etat ligne-etat--teinte">
                  <EtatIcone etat={alerte.etat} />
                  <span className="ligne-etat__texte">
                    <span className="ligne-etat__titre">{texteEtatAlerte(alerte)}</span>
                    <span className="ligne-etat__texte-secondaire">{alerte.resume}</span>
                  </span>
                  <Icon nom="chevron" taille={20} />
                </Link>
              ) : (
                <div className="ligne-etat ligne-etat--teinte">
                  <EtatIcone etat="ok" />
                  <span className="ligne-etat__texte">
                    <span className="ligne-etat__titre">Trafic normal</span>
                    <span className="ligne-etat__texte-secondaire">Aucune perturbation</span>
                  </span>
                </div>
              )}

              {/* Me notifier */}
              <Interrupteur
                libelle="Me notifier"
                complementCache={`pour la ${nom}`}
                description="Alertes, retards et incidents"
                actif={preferences.notifications.includes(ligneId)}
                onChange={() => basculerNotification(ligneId)}
                icone={<Icon nom="alertes" taille={22} />}
              />
            </li>
          );
        })}
      </ul>

      {/* Ajouter une ligne : on déplie la liste des lignes qui ne sont pas encore favorites */}
      {autresLignes.length > 0 && (
        <div className="ajout-ligne">
          <button
            type="button"
            className="bouton bouton--doux bouton--large"
            aria-expanded={ajoutOuvert}
            aria-controls="liste-ajout"
            onClick={() => setAjoutOuvert(!ajoutOuvert)}
          >
            <span className="bouton__plus" aria-hidden="true">
              +
            </span>
            Ajouter une ligne favorite
          </button>

          {ajoutOuvert && (
            <ul id="liste-ajout" className="carte liste-ajout">
              {autresLignes.map((ligne) => (
                <li key={ligne.id}>
                  <button
                    type="button"
                    className="ligne-a-ajouter"
                    onClick={() => {
                      basculerFavori(ligne.id);
                      if (autresLignes.length === 1) setAjoutOuvert(false);
                    }}
                  >
                    <LigneBadge ligneId={ligne.id} />
                    <span className="ligne-a-ajouter__nom" aria-hidden="true">
                      {nomCourt(ligne.id)}
                    </span>
                    <span className="ligne-a-ajouter__action">
                      Ajouter<span className="visually-hidden"> aux favoris</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </SousEcran>
  );
}

/* ---------- Notifications : activées ou non, jours de la semaine ---------- */
export function ProfilNotifications() {
  const { preferences, changerReglage, basculerJour } = usePreferences();
  const nbLignes = preferences.notifications.length;

  return (
    <SousEcran titre="Notifications" sousTitre="Choisissez quand RAMÉO vous prévient.">
      <div className="carte reglages">
        <Interrupteur
          libelle="Recevoir des notifications"
          description="Perturbations, retards et ascenseurs sur vos lignes"
          actif={preferences.notificationsActives}
          onChange={(v) => changerReglage('notificationsActives', v)}
          icone={<Icon nom="alertes" taille={22} />}
        />
      </div>

      {preferences.notificationsActives && (
        <>
          <section className="section" aria-labelledby="titre-jours">
            <h2 id="titre-jours">Jours</h2>
            <div className="jours" role="group" aria-labelledby="titre-jours">
              {JOURS.map((jour, index) => (
                <button
                  key={jour}
                  type="button"
                  className="jour"
                  aria-pressed={preferences.joursNotification.includes(index)}
                  aria-label={JOURS_COMPLETS[index]}
                  onClick={() => basculerJour(index)}
                >
                  {jour}
                </button>
              ))}
            </div>
          </section>

          <section className="section" aria-labelledby="titre-lignes-notif">
            <h2 id="titre-lignes-notif">Lignes</h2>
            <Link to="/profil/favoris" className="carte ligne-profil">
              <span className="ligne-profil__icone">
                <Icon nom="etoile" taille={24} plein />
              </span>
              <span className="ligne-profil__texte">
                <span className="ligne-profil__titre">Choisir les lignes</span>
                <span className="ligne-profil__sous-titre">
                  {nbLignes === 0
                    ? 'Aucune ligne pour l’instant'
                    : `${nbLignes} ligne${nbLignes > 1 ? 's' : ''} : ${preferences.notifications.map(nomCourt).join(', ')}`}
                </span>
              </span>
              <Icon nom="chevron" taille={22} />
            </Link>
          </section>
        </>
      )}
    </SousEcran>
  );
}

/* ---------- Affichage et lisibilité ---------- */
export function ProfilAffichage() {
  const { preferences, changerReglage } = usePreferences();

  return (
    <SousEcran titre="Affichage et lisibilité" sousTitre="Appliqués tout de suite, sur tous les écrans.">
      <div className="carte reglages">
        <Interrupteur
          libelle="Texte plus grand"
          description="Agrandit tous les textes de l’application"
          actif={preferences.texteGrand}
          onChange={(v) => changerReglage('texteGrand', v)}
          icone={<span className="icone-texte">A+</span>}
        />
        <Interrupteur
          libelle="Contraste renforcé"
          description="Couleurs plus foncées et contours bien visibles"
          actif={preferences.contrasteRenforce}
          onChange={(v) => changerReglage('contrasteRenforce', v)}
          icone={<Icon nom="oeil" taille={22} />}
        />
        <Interrupteur
          libelle="Réduire les animations"
          description="Supprime les effets de mouvement (le réglage du téléphone est aussi respecté)"
          actif={preferences.animationsReduites}
          onChange={(v) => changerReglage('animationsReduites', v)}
          icone={<Icon nom="horloge" taille={22} />}
        />
      </div>
    </SousEcran>
  );
}

/* ---------- Confidentialité : données et sécurité ---------- */
export function ProfilConfidentialite() {
  const { toutEffacer } = usePreferences();
  const navigate = useNavigate();
  const [confirmation, setConfirmation] = useState(false);

  return (
    <SousEcran titre="Confidentialité" sousTitre="Données et sécurité">
      <div className="carte texte-info">
        <h2>Vos données restent sur votre téléphone</h2>
        <p>
          Votre nom, votre e-mail, votre photo, vos lignes favorites et vos réglages sont enregistrés uniquement dans
          ce téléphone. Ils ne sont envoyés à personne.
        </p>
        <p>
          La carte des trajets utilise le fond de carte OpenStreetMap : elle a besoin d’Internet pour afficher les rues.
        </p>
        <p>
          Les perturbations, retards et états des ascenseurs affichés sont des exemples préparés pour la présentation
          de RAMÉO.
        </p>
      </div>

      {!confirmation ? (
        <button type="button" className="bouton bouton--secondaire bouton--large" onClick={() => setConfirmation(true)}>
          Effacer mes données
        </button>
      ) : (
        <div className="carte confirmation" role="alertdialog" aria-labelledby="titre-confirmation">
          <h2 id="titre-confirmation">Tout effacer ?</h2>
          <p>
            Votre profil, votre photo, vos favoris et vos réglages reviendront à leur état de départ. On ne peut pas
            annuler.
          </p>
          <div className="actions">
            <button
              type="button"
              className="bouton bouton--principal"
              onClick={() => {
                toutEffacer();
                navigate('/profil');
              }}
            >
              Oui, tout effacer
            </button>
            <button type="button" className="bouton bouton--secondaire" onClick={() => setConfirmation(false)}>
              Annuler
            </button>
          </div>
        </div>
      )}
    </SousEcran>
  );
}

/* ---------- Mes signalements (construit au sprint 4) ---------- */
export function ProfilSignalements() {
  return (
    <SousEcran titre="Mes signalements" sousTitre="Les problèmes que vous avez signalés et leur suivi.">
      <Bientot sprint={4} />
    </SousEcran>
  );
}
