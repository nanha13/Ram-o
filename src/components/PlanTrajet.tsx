import { trouverLigne } from '../data/lignes';
import { trouverStation } from '../data/stations';
import type { Itineraire } from '../data/types';

/*
  PLAN SIMPLIFIÉ D'UN ITINÉRAIRE (un dessin, pas une vraie carte) — style de la maquette.
  - Le tracé est une courbe toujours identique, découpée en morceaux selon la durée de chaque étape.
  - En métro / RER / bus : trait orange épais + pastille de la ligne + petits ronds (arrêts).
  - À pied : pointillés gris.
  Pour les lecteurs d'écran, le dessin est résumé dans un texte (aria-label).
*/

// Courbe de Bézier (4 points de contrôle) : départ en haut à gauche, arrivée en bas à droite.
const P0 = { x: 48, y: 52 };
const P1 = { x: 110, y: 230 };
const P2 = { x: 270, y: 20 };
const P3 = { x: 330, y: 172 };
const NB_POINTS = 60;

function pointSurLaCourbe(t: number) {
  const u = 1 - t;
  return {
    x: u ** 3 * P0.x + 3 * u * u * t * P1.x + 3 * u * t * t * P2.x + t ** 3 * P3.x,
    y: u ** 3 * P0.y + 3 * u * u * t * P1.y + 3 * u * t * t * P2.y + t ** 3 * P3.y,
  };
}

const points = Array.from({ length: NB_POINTS + 1 }, (_, i) => pointSurLaCourbe(i / NB_POINTS));

interface PlanTrajetProps {
  itineraire: Itineraire;
  pleineLargeur?: boolean; // le plan touche les bords de l'écran (maquette)
}

export function PlanTrajet({ itineraire, pleineLargeur = false }: PlanTrajetProps) {
  const depart = trouverStation(itineraire.departId);
  const arrivee = trouverStation(itineraire.arriveeId);

  // On découpe la courbe : chaque étape prend une part proportionnelle à sa durée.
  const dureeTotale = itineraire.etapes.reduce((t, e) => t + e.duree, 0);
  let debut = 0;
  const morceaux = itineraire.etapes.map((etape) => {
    const fin = debut + Math.round((etape.duree / dureeTotale) * NB_POINTS);
    const morceau = { etape, pts: points.slice(debut, Math.min(fin, NB_POINTS) + 1) };
    debut = fin;
    return morceau;
  });

  const description = `Plan simplifié : ${depart?.nom} vers ${arrivee?.nom}, ${itineraire.etapes
    .map((e) => (e.type === 'marche' ? `${e.duree} min à pied` : `${trouverLigne(e.ligneId)?.nom}, ${e.duree} min`))
    .join(', puis ')}.`;

  return (
    <figure className={`plan${pleineLargeur ? ' plan--pleine-largeur' : ''}`}>
      <svg viewBox="0 0 390 240" role="img" aria-label={description} focusable="false">
        {/* Fond de « ville » : îlots, parcs, Seine et rues */}
        <rect width="390" height="240" fill="#F4EEE7" />
        <g fill="#ECE4DA">
          <rect x="140" y="60" width="50" height="40" rx="4" />
          <rect x="20" y="110" width="60" height="45" rx="4" />
          <rect x="250" y="190" width="70" height="35" rx="4" />
          <rect x="300" y="60" width="60" height="45" rx="4" />
        </g>
        <g fill="#DCEBD3">
          <path d="M250 20h70l10 40h-60z" />
          <path d="M20 185h70l-10 45H25z" />
          <path d="M335 120h45v40h-35z" />
        </g>
        <path d="M0 150 C90 132 170 170 390 136" stroke="#DDE9F2" strokeWidth="16" fill="none" />
        <g stroke="#FFFFFF" strokeWidth="7" fill="none" strokeLinecap="round">
          <path d="M0 78 L390 40" />
          <path d="M0 214 L390 228" />
          <path d="M120 0 L100 240" />
          <path d="M215 0 L240 240" />
          <path d="M300 0 L322 240" />
        </g>
        <g stroke="#FFFFFF" strokeWidth="3" fill="none">
          <path d="M0 30 L390 105" />
          <path d="M60 0 L40 240" />
          <path d="M165 0 L175 240" />
          <path d="M360 0 L375 240" />
        </g>

        {/* Tracé, étape par étape */}
        {morceaux.map(({ etape, pts }, i) => (
          <polyline
            key={i}
            points={pts.map((p) => `${p.x},${p.y}`).join(' ')}
            fill="none"
            stroke={etape.type === 'marche' ? '#6B6B6B' : '#F97336'}
            strokeWidth={etape.type === 'marche' ? 3.5 : 7}
            strokeDasharray={etape.type === 'marche' ? '1 7' : undefined}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}

        {/* Arrêts : petits ronds blancs cerclés d'orange le long des morceaux en transport */}
        {morceaux.map(({ etape, pts }, i) =>
          etape.type === 'transport'
            ? pts
                .filter((_, j) => j > 0 && j < pts.length - 1 && j % 6 === 0)
                .map((p, j) => (
                  <circle key={`a${i}-${j}`} cx={p.x} cy={p.y} r="5.5" fill="#FFFFFF" stroke="#F97336" strokeWidth="3" />
                ))
            : null,
        )}

        {/* Pastilles des lignes, à côté du milieu de chaque morceau en transport */}
        {morceaux.map(({ etape, pts }, i) => {
          if (etape.type !== 'transport' || pts.length === 0) return null;
          const ligne = trouverLigne(etape.ligneId);
          const milieu = pts[Math.floor(pts.length / 2)];
          if (!ligne) return null;
          return (
            <g key={`p${i}`} transform={`translate(${milieu.x + 10} ${milieu.y - 40})`}>
              <rect width="26" height="26" rx={ligne.mode === 'rer' ? 13 : 6} fill={ligne.couleur} />
              <text x="13" y="18" textAnchor="middle" fontSize="14" fontWeight="800" fill={ligne.couleurTexte}>
                {ligne.numero}
              </text>
            </g>
          );
        })}

        {/* Départ : repère vert + étiquette blanche */}
        <circle cx={P0.x} cy={P0.y} r="6" fill="#FFFFFF" stroke="#1F3A8A" strokeWidth="3" />
        <path
          transform={`translate(${P0.x - 11} ${P0.y - 34})`}
          d="M11 0a11 11 0 0 1 11 11c0 8-11 18-11 18S0 19 0 11A11 11 0 0 1 11 0z"
          fill="#15803D"
        />
        <circle cx={P0.x} cy={P0.y - 23} r="4" fill="#FFFFFF" />
        <Etiquette x={P0.x + 18} y={P0.y - 44} texte={depart?.nom ?? ''} />

        {/* Arrivée : repère orange + étiquette blanche */}
        <path
          transform={`translate(${P3.x - 13} ${P3.y - 34})`}
          d="M13 0a13 13 0 0 1 13 13c0 9-13 21-13 21S0 22 0 13A13 13 0 0 1 13 0z"
          fill="#F97336"
          stroke="#FFFFFF"
          strokeWidth="2.5"
        />
        <circle cx={P3.x} cy={P3.y - 21} r="5" fill="#FFFFFF" />
        <Etiquette x={P3.x - 158} y={P3.y + 6} texte={arrivee?.nom ?? ''} />
      </svg>
      <figcaption className="visually-hidden">Plan simplifié, pas à l’échelle.</figcaption>
    </figure>
  );
}

/* Petite étiquette blanche arrondie avec le nom d'une station. */
function Etiquette({ x, y, texte }: { x: number; y: number; texte: string }) {
  const largeur = texte.length * 7.4 + 20;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={largeur} height="26" rx="13" fill="#FFFFFF" />
      <text x="10" y="17.5" fontSize="13" fontWeight="700" fill="#1F1F1F">
        {texte}
      </text>
    </g>
  );
}
