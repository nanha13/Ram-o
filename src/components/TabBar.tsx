import { NavLink } from 'react-router-dom';
import { Icon, type NomIcone } from './Icon';

/*
  BARRE D'ONGLETS en bas de l'écran : 4 onglets.
  NavLink ajoute automatiquement aria-current="page" sur l'onglet actif :
  les lecteurs d'écran annoncent donc « page actuelle ».
  L'onglet actif a une icône pleine, un texte en gras et un trait : jamais la couleur seule.
*/
const onglets: { chemin: string; libelle: string; icone: NomIcone }[] = [
  { chemin: '/', libelle: 'Accueil', icone: 'accueil' },
  { chemin: '/trajets', libelle: 'Trajets', icone: 'trajets' },
  { chemin: '/alertes', libelle: 'Alertes', icone: 'alertes' },
  { chemin: '/profil', libelle: 'Profil', icone: 'profil' },
];

export function TabBar() {
  return (
    <nav className="barre-onglets" aria-label="Navigation principale">
      <ul>
        {onglets.map((onglet) => (
          <li key={onglet.chemin}>
            <NavLink to={onglet.chemin} end={onglet.chemin === '/'} className="onglet">
              {({ isActive }) => (
                <>
                  <Icon nom={onglet.icone} plein={isActive && onglet.icone !== 'trajets'} />
                  <span>{onglet.libelle}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
