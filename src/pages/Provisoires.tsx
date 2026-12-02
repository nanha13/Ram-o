import { Link } from 'react-router-dom';
import { PageTitre } from '../components/PageTitre';

/*
  PAGE INTROUVABLE : affichée quand l'adresse ne correspond à aucun écran.
*/
export function PageIntrouvable() {
  return (
    <>
      <PageTitre titre="Page introuvable" />
      <Link to="/" className="bouton bouton--secondaire">
        Revenir à l’accueil
      </Link>
    </>
  );
}
