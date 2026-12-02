import { Link, Outlet, useLocation } from 'react-router-dom';
import { notificationsPour } from '../data/notifications';
import { usePreferences } from '../preferences/Preferences';
import { Icon } from './Icon';
import { TabBar } from './TabBar';

/*
  CADRE COMMUN à tous les écrans (forme : maquette docs/maquette.webp) :
  - lien « Aller au contenu » (pour la navigation au clavier)
  - sur l'Accueil seulement : la grande vague orange, le logo RAMÉO et la cloche
  - zone de contenu (<Outlet /> = l'écran actuel)
  - barre d'onglets en bas
*/
export function Layout() {
  const surAccueil = useLocation().pathname === '/';

  return (
    <div className="app">
      <a href="#contenu" className="lien-evitement">
        Aller au contenu
      </a>

      {surAccueil && <Vague />}

      {/* En-tête (logo + cloche) : seulement sur l'Accueil, comme sur la maquette */}
      {surAccueil && (
        <header className="entete">
          <Link to="/" className="entete__marque" aria-label="RAMÉO, accueil">
            <img src="/logo.png" alt="" className="entete__logo" width={40} height={40} />
            <span aria-hidden="true">RAMÉO</span>
          </Link>
          <Cloche />
        </header>
      )}

      <main id="contenu" className={`contenu${surAccueil ? '' : ' contenu--sans-entete'}`}>
        <Outlet />
      </main>

      <TabBar />
    </div>
  );
}

/*
  Cloche des notifications (Accueil) : mène aux « Exemples de notifications » de l'écran Alertes.
  Un point orange signale des notifications pas encore vues ; le nombre est lu par les lecteurs d'écran.
*/
function Cloche() {
  const { preferences } = usePreferences();
  const nouvelles = notificationsPour(preferences).filter(
    (n) => !preferences.notificationsVues.includes(n.id),
  ).length;

  return (
    <Link
      to="/alertes#notifications"
      className="cloche"
      aria-label={nouvelles > 0 ? `Notifications : ${nouvelles} nouvelle${nouvelles > 1 ? 's' : ''}` : 'Notifications'}
    >
      <Icon nom="alertes" taille={28} />
      {nouvelles > 0 && <span className="cloche__point" aria-hidden="true" />}
    </Link>
  );
}

/* Décor de l'Accueil : une vague pêche → orange qui descend de la droite. */
function Vague() {
  return (
    <svg className="vague" viewBox="0 0 390 300" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="vague-peche" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0.2" stopColor="#FFDCC6" stopOpacity="0" />
          <stop offset="0.4" stopColor="#FFDCC6" />
          <stop offset="1" stopColor="#FDB48C" />
        </linearGradient>
        <linearGradient id="vague-orange" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0.3" stopColor="#F97336" stopOpacity="0" />
          <stop offset="0.6" stopColor="#FB8A50" />
          <stop offset="1" stopColor="#F97336" />
        </linearGradient>
      </defs>
      <path d="M390 40C362 150 300 222 60 270L390 300z" fill="url(#vague-peche)" />
      <path d="M390 120C360 205 305 250 130 284L390 300z" fill="url(#vague-orange)" />
    </svg>
  );
}
