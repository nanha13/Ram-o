import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { PreferencesProvider } from './preferences/Preferences';
import { SignalementsProvider } from './preferences/Signalements';
import './styles/theme.css';
import './styles/global.css';

// Point de départ : on affiche l'application dans la balise <div id="root"> de index.html.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* Les préférences (favoris, réglages…) sont disponibles dans toute l'application */}
    <PreferencesProvider>
      <SignalementsProvider>
        <App />
      </SignalementsProvider>
    </PreferencesProvider>
  </StrictMode>,
);
