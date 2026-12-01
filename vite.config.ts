import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Configuration de Vite : l'outil qui lance l'application pendant le développement.
export default defineConfig({
  plugins: [react()],
});
