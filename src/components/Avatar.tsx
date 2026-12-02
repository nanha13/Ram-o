/*
  AVATAR : la photo de profil si l'utilisateur en a mis une,
  sinon un rond orange avec l'initiale du nom (comme sur la maquette).
  L'image est décorative : le nom est toujours écrit à côté.
*/
interface AvatarProps {
  nom: string;
  photo: string | null;
  taille?: 'normale' | 'grande';
}

export function Avatar({ nom, photo, taille = 'normale' }: AvatarProps) {
  const initiale = nom.trim().charAt(0).toUpperCase() || '?';
  return (
    <span className={`avatar avatar--${taille}`} aria-hidden="true">
      {photo ? <img src={photo} alt="" className="avatar__photo" /> : initiale}
    </span>
  );
}

/**
  Réduit une photo choisie sur le téléphone (sinon elle serait trop lourde à garder dedans),
  puis la renvoie sous forme de texte.
  - carre = true : recadrée en carré de « taille » pixels (photo de profil) ;
  - carre = false : garde sa forme, le plus grand côté fait « taille » pixels (photo de signalement).
*/
export function preparerPhoto(fichier: File, { carre = true, taille = 256 } = {}): Promise<string> {
  return new Promise((resoudre, rejeter) => {
    const lecteur = new FileReader();
    lecteur.onerror = () => rejeter(new Error('Lecture impossible'));
    lecteur.onload = () => {
      const image = new Image();
      image.onerror = () => rejeter(new Error('Image illisible'));
      image.onload = () => {
        const toile = document.createElement('canvas');
        const dessin = toile.getContext('2d');
        if (!dessin) return rejeter(new Error('Dessin impossible'));
        if (carre) {
          // On garde le centre de la photo (recadrage carré).
          toile.width = taille;
          toile.height = taille;
          const min = Math.min(image.width, image.height);
          const x = (image.width - min) / 2;
          const y = (image.height - min) / 2;
          dessin.drawImage(image, x, y, min, min, 0, 0, taille, taille);
        } else {
          // On garde toute la photo, simplement réduite.
          const echelle = Math.min(1, taille / Math.max(image.width, image.height));
          toile.width = Math.round(image.width * echelle);
          toile.height = Math.round(image.height * echelle);
          dessin.drawImage(image, 0, 0, toile.width, toile.height);
        }
        resoudre(toile.toDataURL('image/jpeg', 0.8));
      };
      image.src = String(lecteur.result);
    };
    lecteur.readAsDataURL(fichier);
  });
}
