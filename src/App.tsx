import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Accueil } from './pages/Accueil';
import { AlerteDetail } from './pages/AlerteDetail';
import { Alertes } from './pages/Alertes';
import { ItineraireDetail } from './pages/ItineraireDetail';
import { Entraide, PageIntrouvable, Profil } from './pages/Provisoires';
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
          <Route path="/entraide" element={<Entraide />} />
          <Route path="/profil" element={<Profil />} />
          <Route path="*" element={<PageIntrouvable />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
