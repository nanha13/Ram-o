import { Link, Outlet, useLocation } from 'react-router-dom';
import { TabBar } from './TabBar';

/*
  CADRE COMMUN à tous les écrans (forme : maquette docs/maquette.webp) :
  - lien « Aller au contenu » (pour la navigation au clavier)
  - sur l'Accueil seulement : la grande vague orange et le logo RAMÉO
  - partout : le badge « Démo · données fictives » en haut à droite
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

      <header className={`entete${surAccueil ? '' : ' entete--compacte'}`}>
        {surAccueil ? (
          <Link to="/" className="entete__marque" aria-label="RAMÉO, accueil">
            <img src="/logo.png" alt="" className="entete__logo" width={40} height={40} />
            <span aria-hidden="true">RAMÉO</span>
          </Link>
        ) : (
          <span />
        )}
        <span className="badge-demo">Démo · données fictives</span>
      </header>

      <main id="contenu" className="contenu">
        <Outlet />
      </main>

      <TabBar />
    </div>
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
