import { useEffect, useRef } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { alertes, estEnCours, sousTitreAlerte, titreCourt } from '../data/alertes';
import { notificationsPour, raisonSansNotification, type Notification } from '../data/notifications';
import { usePreferences } from '../preferences/Preferences';
import type { Alerte } from '../data/types';
import { EtatIcone, EtatTag, texteCourtAlerte, texteEtatAlerte } from '../components/EtatTag';
import { Icon } from '../components/Icon';
import { PageTitre } from '../components/PageTitre';

/*
  ÉCRAN ALERTES : liste filtrable.
  Le filtre choisi est rangé dans l'adresse (ex. /alertes?filtre=ascenseurs) :
  on peut donc y arriver directement depuis l'accueil, et le bouton « retour » le conserve.
*/

type Filtre = 'toutes' | 'mes-lignes' | 'ascenseurs';

const filtres: { valeur: Filtre; libelle: string }[] = [
  { valeur: 'toutes', libelle: 'Toutes' },
  { valeur: 'mes-lignes', libelle: 'Mes lignes' },
  { valeur: 'ascenseurs', libelle: 'Accessibilité' },
];

function filtrer(liste: Alerte[], filtre: Filtre, favoris: string[]): Alerte[] {
  if (filtre === 'mes-lignes') {
    return liste.filter((alerte) => alerte.lignes.some((id) => favoris.includes(id)));
  }
  if (filtre === 'ascenseurs') {
    return liste.filter((alerte) => alerte.type === 'ascenseur');
  }
  return liste;
}

export function Alertes() {
  const [parametres, setParametres] = useSearchParams();
  const valeurAdresse = parametres.get('filtre');
  const filtreActif: Filtre = filtres.some((f) => f.valeur === valeurAdresse) ? (valeurAdresse as Filtre) : 'toutes';

  const { preferences, marquerNotificationsVues } = usePreferences();
  const resultat = filtrer(alertes, filtreActif, preferences.favoris);

  function choisirFiltre(filtre: Filtre) {
    setParametres(filtre === 'toutes' ? {} : { filtre }, { replace: true });
  }

  return (
    <>
      <PageTitre titre="Alertes" sousTitre="Toutes les informations importantes sur le réseau en temps réel." />

      <div className="section">
        <div className="filtres" role="group" aria-label="Filtrer les alertes">
          {filtres.map((filtre) => (
            <button
              key={filtre.valeur}
              type="button"
              className="filtre"
              aria-pressed={filtreActif === filtre.valeur}
              onClick={() => choisirFiltre(filtre.valeur)}
            >
              {filtre.libelle}
            </button>
          ))}
        </div>

        {/* role="status" : le lecteur d'écran annonce le nombre de résultats à chaque changement de filtre */}
        <p className="visually-hidden" role="status">
          {resultat.length} alerte{resultat.length > 1 ? 's' : ''}
        </p>

        {resultat.length === 0 ? (
          <p className="carte vide">Aucune alerte pour ce filtre.</p>
        ) : (
          <ul className="liste-alertes">
            {resultat.map((alerte) => (
              <li key={alerte.id}>
                <CarteAlerte alerte={alerte} />
              </li>
            ))}
          </ul>
        )}
      </div>

      <ExemplesNotifications
        notifications={notificationsPour(preferences)}
        raisonVide={raisonSansNotification(preferences)}
        onVues={marquerNotificationsVues}
      />
    </>
  );
}

/*
  « Exemples de notifications » (maquette) : ce que l'appli enverrait pour les lignes
  où « Me notifier » est activé dans le Profil. On y arrive aussi par la cloche de l'Accueil.
*/
interface ExemplesNotificationsProps {
  notifications: Notification[];
  raisonVide?: string; // pourquoi il n'y a rien (notifications coupées, jour non choisi…)
  onVues: (ids: string[]) => void;
}

function ExemplesNotifications({ notifications, raisonVide, onVues }: ExemplesNotificationsProps) {
  const { hash } = useLocation();
  const refTitre = useRef<HTMLHeadingElement>(null);
  const ids = notifications.map((n) => n.id).join(',');

  // Arrivée par la cloche (#notifications) : on descend jusqu'ici et on y place le focus.
  useEffect(() => {
    if (hash === '#notifications') {
      refTitre.current?.scrollIntoView({ block: 'start' });
      refTitre.current?.focus({ preventScroll: true });
    }
  }, [hash]);

  // Une fois affichées, les notifications sont « vues » : le point orange de la cloche disparaît.
  useEffect(() => {
    if (ids) onVues(ids.split(','));
  }, [ids, onVues]);

  return (
    <section id="notifications" className="section" aria-labelledby="titre-notifications">
      <h2 id="titre-notifications" ref={refTitre} tabIndex={-1} className="titre-icone">
        <Icon nom="alertes" taille={24} />
        Exemples de notifications
      </h2>

      {notifications.length === 0 ? (
        <p className="carte vide">
          {raisonVide ?? 'Aucune notification pour le moment.'}{' '}
          <Link to="/profil/notifications" className="lien">
            Régler les notifications
          </Link>
        </p>
      ) : (
        <ul className="liste-alertes">
          {notifications.map((n, index) => (
            <li key={n.id}>
              <Link to={`/alertes/${n.alerteId}`} className="carte notification">
                <img src="/logo.png" alt="" className="notification__logo" width={40} height={40} />
                <span className="notification__corps">
                  <span className="notification__haut">
                    <span className="notification__app">RAMÉO</span>
                    <span className="note">{index === 0 ? 'maintenant' : n.heure}</span>
                  </span>
                  <span className="notification__titre">{n.titre}</span>
                  <span className="notification__texte">{n.texte}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/*
  Carte d'une alerte, comme sur la maquette :
  grande icône à gauche, titre court + pastille à droite, heure, description.
  Pour les ascenseurs, l'icône est un fauteuil roulant : la pastille garde alors sa petite icône d'état.
*/
function CarteAlerte({ alerte }: { alerte: Alerte }) {
  const estAscenseur = alerte.type === 'ascenseur';
  const sousTitre = sousTitreAlerte(alerte);
  return (
    <Link to={`/alertes/${alerte.id}`} className="carte alerte-carte">
      <EtatIcone etat={alerte.etat} icone={estAscenseur ? 'accessible' : undefined} />
      <div className="alerte-carte__corps">
        <div className="alerte-carte__haut">
          <h2 className="alerte-carte__titre">{titreCourt(alerte)}</h2>
          <EtatTag
            etat={alerte.etat}
            texte={texteEtatAlerte(alerte)}
            texteCourt={texteCourtAlerte(alerte)}
            sansIcone={!estAscenseur}
          />
        </div>
        {sousTitre && <p className="alerte-carte__sous-titre">{sousTitre}</p>}
        <p className="note">
          {estEnCours(alerte) ? 'Aujourd’hui' : 'Ce soir'} à {alerte.depuis}
        </p>
        <p className="alerte-carte__texte">{alerte.resume}</p>
      </div>
      <Icon nom="chevron" taille={20} />
    </Link>
  );
}
