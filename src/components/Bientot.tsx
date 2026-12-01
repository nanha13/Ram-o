import type { ReactNode } from 'react';
import { Icon } from './Icon';

/* Contenu provisoire pour les écrans qui seront codés dans un prochain sprint. */
export function Bientot({ sprint, children }: { sprint: number; children?: ReactNode }) {
  return (
    <div className="carte bientot">
      <Icon nom="outils" taille={40} />
      <h2>Bientôt disponible</h2>
      <p>Cet écran sera construit au sprint {sprint}.</p>
      {children}
    </div>
  );
}
