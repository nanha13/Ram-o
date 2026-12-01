import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

/*
  TITRE D'ÉCRAN.
  Quand on change d'écran, on remonte en haut de la page et on place le « focus » sur le titre :
  ainsi, un lecteur d'écran annonce immédiatement le nom du nouvel écran.
*/
interface PageTitreProps {
  titre: string;
  sousTitre?: string;
  centre?: boolean; // titre plus petit et centré (écran Itinéraire de la maquette)
}

export function PageTitre({ titre, sousTitre, centre = false }: PageTitreProps) {
  const refTitre = useRef<HTMLHeadingElement>(null);
  const location = useLocation();

  useEffect(() => {
    document.title = `${titre} · RAMÉO`;
    // « default » = tout premier affichage de l'appli : on ne déplace pas le focus.
    if (location.key !== 'default') {
      window.scrollTo(0, 0);
      refTitre.current?.focus();
    }
    // On ne le fait qu'à l'arrivée sur l'écran, pas à chaque changement de filtre.
  }, [titre]);

  return (
    <div className={`page-titre${centre ? ' page-titre--centre' : ''}`}>
      <h1 ref={refTitre} tabIndex={-1}>
        {titre}
      </h1>
      {sousTitre && <p>{sousTitre}</p>}
    </div>
  );
}
