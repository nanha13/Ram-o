import L from 'leaflet';
import { CircleMarker, MapContainer, Marker, Polyline, TileLayer, Tooltip, ZoomControl } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { trouverLigne } from '../data/lignes';
import { trouverStation } from '../data/stations';
import type { Itineraire, Position } from '../data/types';

/*
  CARTE INTERACTIVE D'UN ITINÉRAIRE (bibliothèque Leaflet).
  - On peut la déplacer avec le doigt ou la souris, zoomer avec les boutons + et −,
    et toucher un arrêt pour voir son nom.
  - Le fond de carte (rues, parcs…) vient d’OpenStreetMap : il faut une connexion Internet.
  - Les tracés sont dessinés à partir des positions rangées dans src/data/itineraires.ts.
  Couleurs comme sur la maquette : trait orange pour les transports, pointillés gris pour la marche.
*/

const ORANGE = '#F97336';
const GRIS = '#6B6B6B';

/* Repère (« épingle ») dessiné en SVG : vert pour le départ, orange pour l'arrivée. */
function epingle(couleur: string) {
  return L.divIcon({
    className: 'carte-epingle',
    html: `<svg width="30" height="40" viewBox="0 0 30 40" aria-hidden="true">
      <path d="M15 1a14 14 0 0 1 14 14c0 10-14 24-14 24S1 25 1 15A14 14 0 0 1 15 1z" fill="${couleur}" stroke="#fff" stroke-width="2"/>
      <circle cx="15" cy="15" r="5.5" fill="#fff"/></svg>`,
    iconSize: [30, 40],
    iconAnchor: [15, 39],
    tooltipAnchor: [0, -26],
  });
}
const epingleDepart = epingle('#15803D');
const epingleArrivee = epingle('#F97336');

/* Pastille de ligne (« 4 », « B », « 38 ») posée sur la carte. */
function pastille(ligneId: string) {
  const ligne = trouverLigne(ligneId);
  const rond = ligne?.mode === 'rer' ? '50%' : '6px';
  return L.divIcon({
    className: 'carte-pastille',
    html: `<span style="background:${ligne?.couleur};color:${ligne?.couleurTexte};border-radius:${rond}">${ligne?.numero ?? ''}</span>`,
    iconSize: [28, 28],
    iconAnchor: [-6, 34],
  });
}


interface CarteTrajetProps {
  itineraire: Itineraire;
  pleineLargeur?: boolean; // la carte touche les bords de l'écran (écran Trajets)
}

export function CarteTrajet({ itineraire, pleineLargeur = false }: CarteTrajetProps) {
  const depart = trouverStation(itineraire.departId);
  const arrivee = trouverStation(itineraire.arriveeId);
  const tousLesPoints: Position[] = itineraire.etapes.flatMap((e) => e.trace);

  // Texte lu par les lecteurs d'écran à la place du dessin.
  const description = `Carte du trajet ${depart?.nom} → ${arrivee?.nom} : ${itineraire.etapes
    .map((e) => (e.type === 'marche' ? `${e.duree} min à pied` : `${trouverLigne(e.ligneId)?.nom}, ${e.duree} min`))
    .join(', puis ')}.`;

  return (
    <figure className={`carte-trajet${pleineLargeur ? ' carte-trajet--pleine-largeur' : ''}`}>
      <div role="region" aria-label={description}>
        <MapContainer
          // « key » : on recrée la carte quand on change d'itinéraire
          key={itineraire.id}
          bounds={tousLesPoints}
          boundsOptions={{ padding: [44, 44] }}
          scrollWheelZoom={false}
          zoomSnap={0.25}
          zoomControl={false}
          className="carte-trajet__carte"
        >
          {/* Fond de carte OpenStreetMap (gratuit, il faut citer la source en bas à droite) */}
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">les contributeurs OpenStreetMap</a>'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            maxZoom={19}
          />

          {/* Boutons + et − avec des noms en français pour les lecteurs d'écran */}
          <ZoomControl position="topleft" zoomInTitle="Zoomer" zoomOutTitle="Dézoomer" />

          {/* Tracé, étape par étape */}
          {itineraire.etapes.map((etape, i) => (
            <Polyline
              key={`trace-${i}`}
              positions={etape.trace}
              pathOptions={
                etape.type === 'marche'
                  ? { color: GRIS, weight: 4, dashArray: '2 9', lineCap: 'round' }
                  : { color: ORANGE, weight: 7, lineCap: 'round', lineJoin: 'round' }
              }
            />
          ))}

          {/* Arrêts : petits ronds blancs cerclés d'orange (touchez-les pour voir le nom) */}
          {itineraire.etapes.map((etape, i) =>
            etape.type === 'transport'
              ? etape.trace.slice(1, -1).map((point, j) => (
                  <CircleMarker
                    key={`arret-${i}-${j}`}
                    center={point}
                    radius={5}
                    pathOptions={{ color: ORANGE, weight: 3, fillColor: '#FFFFFF', fillOpacity: 1 }}
                  >
                    <Tooltip>Arrêt {j + 1} sur {etape.trace.length - 2} · {trouverLigne(etape.ligneId)?.nom}</Tooltip>
                  </CircleMarker>
                ))
              : null,
          )}

          {/* Pastille de chaque ligne, au milieu de son tracé */}
          {itineraire.etapes.map((etape, i) =>
            etape.type === 'transport' ? (
              <Marker
                key={`ligne-${i}`}
                position={etape.trace[Math.floor(etape.trace.length / 2)]}
                icon={pastille(etape.ligneId)}
                interactive={false}
                keyboard={false}
              />
            ) : null,
          )}

          {/* Départ et arrivée, avec leur nom dans une bulle blanche */}
          {depart && (
            <Marker position={depart.position} icon={epingleDepart} title={`Départ : ${depart.nom}`}>
              <Tooltip permanent direction="right" className="carte-bulle">
                {depart.nom}
              </Tooltip>
            </Marker>
          )}
          {arrivee && (
            <Marker position={arrivee.position} icon={epingleArrivee} title={`Arrivée : ${arrivee.nom}`}>
              <Tooltip permanent direction="top" className="carte-bulle">
                {arrivee.nom}
              </Tooltip>
            </Marker>
          )}
        </MapContainer>
      </div>
      <figcaption className="note">Déplacez la carte avec le doigt, zoomez avec + et −. Tracés approximatifs.</figcaption>
    </figure>
  );
}
