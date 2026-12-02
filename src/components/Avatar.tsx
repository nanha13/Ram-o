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
  Réduit une photo choisie sur le téléphone à un carré de 256 × 256 pixels
  (sinon elle serait trop lourde à garder dans le téléphone), puis la renvoie sous forme de texte.
*/
export function preparerPhoto(fichier: File): Promise<string> {
  return new Promise((resoudre, rejeter) => {
    const lecteur = new FileReader();
    lecteur.onerror = () => rejeter(new Error('Lecture impossible'));
    lecteur.onload = () => {
      const image = new Image();
      image.onerror = () => rejeter(new Error('Image illisible'));
      image.onload = () => {
        const cote = 256;
        const toile = document.createElement('canvas');
        toile.width = cote;
        toile.height = cote;
        const dessin = toile.getContext('2d');
        if (!dessin) return rejeter(new Error('Dessin impossible'));
        // On garde le centre de la photo (recadrage carré).
        const min = Math.min(image.width, image.height);
        const x = (image.width - min) / 2;
        const y = (image.height - min) / 2;
        dessin.drawImage(image, x, y, min, min, 0, 0, cote, cote);
        resoudre(toile.toDataURL('image/jpeg', 0.85));
      };
      image.src = String(lecteur.result);
    };
    lecteur.readAsDataURL(fichier);
  });
}
