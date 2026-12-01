import { Link, Outlet } from 'react-router-dom';
import { TabBar } from './TabBar';

/*
  CADRE COMMUN à tous les écrans :
  - lien « Aller au contenu » (pour la navigation au clavier)
  - vagues orange en décor, en haut à droite (comme sur la maquette)
  - en-tête avec le logo et le badge « Démo · données fictives »
  - zone de contenu (<Outlet /> = l'écran actuel)
  - barre d'onglets en bas
*/
export function Layout() {
  return (
    <div className="app">
      <a href="#contenu" className="lien-evitement">
        Aller au contenu
      </a>

      <Vagues />

      <header className="entete">
        <Link to="/" className="entete__marque" aria-label="RAMÉO, retour à l’accueil">
          <img src="/logo.png" alt="" className="entete__logo" width={36} height={36} />
          <span aria-hidden="true">RAMÉO</span>
        </Link>
        <span className="badge-demo">Démo · données fictives</span>
      </header>

      <main id="contenu" className="contenu">
        <Outlet />
      </main>

      <TabBar />
    </div>
  );
}

/* Décor : deux vagues (pêche et orange). aria-hidden = ignoré par les lecteurs d'écran. */
function Vagues() {
  return (
    <svg className="decor" viewBox="0 0 300 140" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="M300 0v140C230 135 190 95 160 55 140 28 115 8 80 0z" fill="#FFDCC6" />
      <path d="M300 0v92C250 88 222 62 200 34 188 18 178 6 165 0z" fill="#F97336" />
    </svg>
  );
}
