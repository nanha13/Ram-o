import { useId, type ReactNode } from 'react';

/*
  INTERRUPTEUR (« Me notifier », « Texte plus grand »…)
  C'est une vraie case à cocher (role="switch") : elle marche au clavier (Espace)
  et le lecteur d'écran annonce « activé » ou « désactivé ».
  Toute la ligne est cliquable (≥ 44 px de haut).
  Visuellement : le rond passe à droite quand c'est activé (la position change, pas seulement la couleur).
*/
interface InterrupteurProps {
  libelle: string;
  complementCache?: string; // lu seulement par les lecteurs d'écran, ex. « pour la Ligne 4 »
  description?: string;
  actif: boolean;
  onChange: (actif: boolean) => void;
  icone?: ReactNode;
}

export function Interrupteur({ libelle, complementCache, description, actif, onChange, icone }: InterrupteurProps) {
  const idDescription = useId();
  return (
    <label className="interrupteur">
      {icone && (
        <span className="interrupteur__icone" aria-hidden="true">
          {icone}
        </span>
      )}
      <span className="interrupteur__texte">
        <span className="interrupteur__libelle">
          {libelle}
          {complementCache && <span className="visually-hidden"> {complementCache}</span>}
        </span>
        {description && (
          <span id={idDescription} className="interrupteur__description">
            {description}
          </span>
        )}
      </span>
      <input
        type="checkbox"
        role="switch"
        checked={actif}
        onChange={(e) => onChange(e.target.checked)}
        aria-describedby={description ? idDescription : undefined}
      />
    </label>
  );
}
