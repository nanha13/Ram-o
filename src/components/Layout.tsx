import { Link, Outlet } from 'react-router-dom';
import { TabBar } from './TabBar';

/*
  CADRE COMMUN à tous les écrans :
  - lien « Aller au contenu » (pour la navigation au clavier)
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
