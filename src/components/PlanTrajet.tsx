import { trouverLigne } from '../data/lignes';
import { trouverStation } from '../data/stations';
import type { Itineraire } from '../data/types';

/*
  PLAN SIMPLIFIÉ D'UN ITINÉRAIRE (dessin, pas une vraie carte).
  - Le tracé est une courbe toujours identique, découpée en morceaux selon la durée de chaque étape.
  - En métro / RER / bus : trait orange plein + pastille de la ligne.
  - À pied : pointillés gris.
  Pour les lecteurs d'écran, le dessin est résumé dans un texte (aria-label).
*/

// Points de la courbe (courbe de Bézier : 4 points de contrôle).
const P0 = { x: 40, y: 48 };
const P1 = { x: 110, y: 190 };
const P2 = { x: 220, y: -10 };
const P3 = { x: 290, y: 150 };
const NB_POINTS = 60;

function pointSurLaCourbe(t: number) {
  const u = 1 - t;
  return {
    x: u ** 3 * P0.x + 3 * u * u * t * P1.x + 3 * u * t * t * P2.x + t ** 3 * P3.x,
    y: u ** 3 * P0.y + 3 * u * u * t * P1.y + 3 * u * t * t * P2.y + t ** 3 * P3.y,
  };
}

const points = Array.from({ length: NB_POINTS + 1 }, (_, i) => pointSurLaCourbe(i / NB_POINTS));

export function PlanTrajet({ itineraire }: { itineraire: Itineraire }) {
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
    .map((e) => (e.type === 'marche' ? `${e.duree} min à pied` : `${trouverLigne(e.ligneId)?.nom} ${e.duree} min`))
    .join(', puis ')}.`;

  return (
    <figure className="plan">
      <svg viewBox="0 0 330 200" role="img" aria-label={description} focusable="false">
        {/* Fond de « ville » : rues, parc et Seine */}
        <rect width="330" height="200" fill="#F7F1EA" />
        <path d="M0 120 C80 105 150 140 330 110" stroke="#DCEAF4" strokeWidth="14" fill="none" />
        <ellipse cx="250" cy="45" rx="45" ry="22" fill="#DDEFD9" />
        <ellipse cx="70" cy="165" rx="38" ry="18" fill="#DDEFD9" />
        <g stroke="#FFFFFF" strokeWidth="6" fill="none">
          <path d="M0 60 L330 30" />
          <path d="M0 175 L330 190" />
          <path d="M120 0 L100 200" />
          <path d="M200 0 L230 200" />
          <path d="M290 0 L310 200" />
        </g>

        {/* Tracé, étape par étape */}
        {morceaux.map(({ etape, pts }, i) => (
          <polyline
            key={i}
            points={pts.map((p) => `${p.x},${p.y}`).join(' ')}
            fill="none"
            stroke={etape.type === 'marche' ? '#6B6B6B' : '#F97336'}
            strokeWidth={etape.type === 'marche' ? 3 : 6}
            strokeDasharray={etape.type === 'marche' ? '2 6' : undefined}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}

        {/* Pastilles des lignes, au milieu de chaque morceau en transport */}
        {morceaux.map(({ etape, pts }, i) => {
          if (etape.type !== 'transport' || pts.length === 0) return null;
          const ligne = trouverLigne(etape.ligneId);
          const milieu = pts[Math.floor(pts.length / 2)];
          if (!ligne) return null;
          return (
            <g key={`p${i}`} transform={`translate(${milieu.x - 13} ${milieu.y - 13})`}>
              <rect width="26" height="26" rx={ligne.mode === 'rer' ? 13 : 6} fill={ligne.couleur} stroke="#FFFFFF" strokeWidth="2" />
              <text x="13" y="17.5" textAnchor="middle" fontSize="12" fontWeight="800" fill={ligne.couleurTexte}>
                {ligne.numero}
              </text>
            </g>
          );
        })}

        {/* Départ (rond vert) et arrivée (repère orange) */}
        <circle cx={P0.x} cy={P0.y} r="9" fill="#166534" stroke="#FFFFFF" strokeWidth="3" />
        <path
          transform={`translate(${P3.x - 11} ${P3.y - 28})`}
          d="M11 0a11 11 0 0 1 11 11c0 8-11 17-11 17S0 19 0 11A11 11 0 0 1 11 0z"
          fill="#C2410C"
          stroke="#FFFFFF"
          strokeWidth="2"
        />
        <circle cx={P3.x} cy={P3.y - 17} r="4" fill="#FFFFFF" />

        <g fontSize="11" fontWeight="700" fill="#1F1F1F" stroke="#FFFFFF" strokeWidth="3" paintOrder="stroke">
          <text x={P0.x + 14} y={P0.y - 10}>
            {depart?.nom}
          </text>
          <text x={P3.x + 4} y={P3.y + 26} textAnchor="end">
            {arrivee?.nom}
          </text>
        </g>
      </svg>
      <figcaption className="note">Plan simplifié, pas à l’échelle.</figcaption>
    </figure>
  );
}
