import { Link, useSearchParams } from 'react-router-dom';
import { trouverAlerte } from '../data/alertes';
import { Bientot } from '../components/Bientot';
import { PageTitre } from '../components/PageTitre';

/*
  ÉCRANS PROVISOIRES : ils seront remplacés aux prochains sprints.
*/

export function Trajets() {
  // Si on arrive depuis une alerte (bouton « Trouver un autre trajet »), on le rappelle.
  const [parametres] = useSearchParams();
  const alerteId = parametres.get('alerte');
  const alerte = alerteId ? trouverAlerte(alerteId) : undefined;

  return (
    <>
      <PageTitre titre="Trajets" sousTitre="Itinéraires alternatifs, dont trajets sans escalier." />
      <Bientot sprint={2}>
        {alerte && (
          <p>
            Vous cherchez un trajet qui évite : <strong>{alerte.titre}</strong>.
          </p>
        )}
      </Bientot>
    </>
  );
}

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
