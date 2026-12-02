import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Accueil } from './pages/Accueil';
import { AlerteDetail } from './pages/AlerteDetail';
import { Alertes } from './pages/Alertes';
import { ItineraireDetail } from './pages/ItineraireDetail';
import { Profil } from './pages/Profil';
import {
  ProfilAffichage,
  ProfilConfidentialite,
  ProfilFavoris,
  ProfilModifier,
  ProfilNotifications,
  ProfilVoyage,
} from './pages/ProfilSousEcrans';
import { MesSignalements, SignalementDetail } from './pages/MesSignalements';
import { PageIntrouvable } from './pages/Provisoires';
import { Signaler } from './pages/Signaler';
import { Trajets } from './pages/Trajets';

/*
  APP : la table des adresses (« routes »).
  Chaque adresse correspond à un écran. Tous les écrans sont affichés dans le cadre <Layout>.
*/
export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Accueil />} />
          <Route path="/trajets" element={<Trajets />} />
          <Route path="/trajets/:id" element={<ItineraireDetail />} />
          <Route path="/alertes" element={<Alertes />} />
          <Route path="/alertes/:id" element={<AlerteDetail />} />
          <Route path="/profil" element={<Profil />} />
          <Route path="/profil/modifier" element={<ProfilModifier />} />
          <Route path="/profil/voyage" element={<ProfilVoyage />} />
          <Route path="/profil/favoris" element={<ProfilFavoris />} />
          <Route path="/profil/notifications" element={<ProfilNotifications />} />
          <Route path="/profil/affichage" element={<ProfilAffichage />} />
          <Route path="/profil/confidentialite" element={<ProfilConfidentialite />} />
          <Route path="/profil/signalements" element={<MesSignalements />} />
          <Route path="/profil/signalements/:id" element={<SignalementDetail />} />
          <Route path="/signaler" element={<Signaler />} />
          <Route path="*" element={<PageIntrouvable />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
