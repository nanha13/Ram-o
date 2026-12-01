import { Link } from 'react-router-dom';
import { Bientot } from '../components/Bientot';
import { PageTitre } from '../components/PageTitre';

/*
  ÉCRANS PROVISOIRES : ils seront remplacés aux prochains sprints.
*/

export function Entraide() {
  return (
    <>
      <PageTitre titre="Entraide" sousTitre="Demander ou proposer de l’aide, messagerie et signalements." />
      <Bientot sprint={4} />
    </>
  );
}

export function Profil() {
  return (
    <>
      <PageTitre titre="Profil" sousTitre="Lignes favorites, notifications et réglages d’affichage." />
      <Bientot sprint={3} />
    </>
  );
}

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
