import { NavLink } from 'react-router-dom';
import { Icon, type NomIcone } from './Icon';

/*
  BARRE D'ONGLETS en bas de l'écran : 5 onglets.
  NavLink ajoute automatiquement aria-current="page" sur l'onglet actif :
  les lecteurs d'écran annoncent donc « page actuelle ».
*/
const onglets: { chemin: string; libelle: string; icone: NomIcone }[] = [
  { chemin: '/', libelle: 'Accueil', icone: 'accueil' },
  { chemin: '/trajets', libelle: 'Trajets', icone: 'trajets' },
  { chemin: '/alertes', libelle: 'Alertes', icone: 'alertes' },
  { chemin: '/entraide', libelle: 'Entraide', icone: 'entraide' },
  { chemin: '/profil', libelle: 'Profil', icone: 'profil' },
];

export function TabBar() {
  return (
    <nav className="barre-onglets" aria-label="Navigation principale">
      <ul>
        {onglets.map((onglet) => (
          <li key={onglet.chemin}>
            <NavLink to={onglet.chemin} end={onglet.chemin === '/'} className="onglet">
              <Icon nom={onglet.icone} />
              <span>{onglet.libelle}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
