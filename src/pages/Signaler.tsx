import { useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { choixStations, lieuDe, MAX_CARACTERES, MAX_PHOTOS } from '../data/signalements';
import { preparerPhoto } from '../components/Avatar';
import { Icon } from '../components/Icon';
import { PageTitre } from '../components/PageTitre';
import { useSignalements } from '../preferences/Signalements';

/*
  ÉCRAN SIGNALEMENT (sprint 4) — reproduit la maquette (docs/maquette.webp, dernier écran).
  - photos facultatives (jusqu'à 3) : Photothèque ou Appareil photo sur iPhone
  - station et description obligatoires (250 caractères au plus)
  - « Publier » enregistre le signalement dans le téléphone et ouvre son suivi
*/
export function Signaler() {
  const { ajouter } = useSignalements();
  const navigate = useNavigate();

  const [photos, setPhotos] = useState<string[]>([]);
  const [lieu, setLieu] = useState(''); // « stationId|ligneId »
  const [description, setDescription] = useState('');
  const [erreurs, setErreurs] = useState<{ lieu?: string; description?: string; photo?: string; envoi?: string }>({});
  const champPhoto = useRef<HTMLInputElement>(null);
  const champLieu = useRef<HTMLSelectElement>(null);
  const champDescription = useRef<HTMLTextAreaElement>(null);

  async function ajouterPhotos(fichiers: FileList | null) {
    if (!fichiers) return;
    const place = MAX_PHOTOS - photos.length;
    try {
      const nouvelles = await Promise.all(
        [...fichiers].slice(0, place).map((f) => preparerPhoto(f, { carre: false, taille: 900 })),
      );
      setPhotos((p) => [...p, ...nouvelles]);
      setErreurs((e) => ({ ...e, photo: undefined }));
    } catch {
      setErreurs((e) => ({ ...e, photo: 'Cette image n’a pas pu être utilisée. Essayez une autre photo.' }));
    }
    if (champPhoto.current) champPhoto.current.value = ''; // permet de rechoisir la même photo
  }

  function publier(e: FormEvent) {
    e.preventDefault();
    const nouvellesErreurs: typeof erreurs = {};
    if (!lieu) nouvellesErreurs.lieu = 'Choisissez la station concernée.';
    if (!description.trim()) nouvellesErreurs.description = 'Décrivez le problème en quelques mots.';
    setErreurs(nouvellesErreurs);

    // Le curseur va sur le premier champ à corriger (utile au clavier et au lecteur d'écran).
    if (nouvellesErreurs.lieu) return champLieu.current?.focus();
    if (nouvellesErreurs.description) return champDescription.current?.focus();

    const [stationId, ligneId] = lieu.split('|');
    const id = `s${Date.now()}`;
    const ok = ajouter({ id, stationId, ligneId, description: description.trim(), photos, creeLe: Date.now() });
    if (!ok) {
      setErreurs({ envoi: 'Le téléphone n’a plus assez de place pour ces photos. Retirez une photo et réessayez.' });
      return;
    }
    navigate(`/profil/signalements/${id}`, { state: { nouveau: true } });
  }

  return (
    <>
      <PageTitre
        titre="Signalement"
        sousTitre="Signalez un problème sur le réseau (équipement, propreté, accessibilité, etc.)."
      />

      <form className="signalement" onSubmit={publier} noValidate>
        {/* ----- Photos ----- */}
        <fieldset className="signalement__groupe">
          <legend className="signalement__label">
            Ajouter une photo <span className="signalement__facultatif">(facultatif)</span>
          </legend>
          <ul className="photos">
            {photos.map((photo, index) => (
              <li key={index} className="photos__case">
                <img src={photo} alt={`Photo ${index + 1}`} className="photos__image" />
                <button
                  type="button"
                  className="photos__retirer"
                  onClick={() => setPhotos((p) => p.filter((_, i) => i !== index))}
                  aria-label={`Retirer la photo ${index + 1}`}
                >
                  <span className="photos__retirer-rond" aria-hidden="true">
                    <Icon nom="croix" taille={18} />
                  </span>
                </button>
              </li>
            ))}
            {photos.length < MAX_PHOTOS && (
              <li className="photos__case">
                {/* Sur iPhone : « Photothèque », « Prendre une photo » ou « Choisir un fichier » */}
                <button type="button" className="photos__ajouter" onClick={() => champPhoto.current?.click()}>
                  <Icon nom="appareil" taille={30} />
                  Ajouter une photo
                </button>
              </li>
            )}
          </ul>
          <input
            ref={champPhoto}
            type="file"
            accept="image/*"
            multiple
            className="visually-hidden"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(e) => ajouterPhotos(e.target.files)}
          />
          {erreurs.photo && (
            <p className="signalement__erreur" role="alert">
              {erreurs.photo}
            </p>
          )}
        </fieldset>

        {/* ----- Station ----- */}
        <div className="signalement__groupe">
          <label htmlFor="lieu" className="signalement__label">
            <Icon nom="position" taille={20} />
            Station <span className="signalement__requis" aria-hidden="true">*</span>
            <span className="visually-hidden">(obligatoire)</span>
          </label>
          <select
            id="lieu"
            ref={champLieu}
            className="signalement__champ"
            value={lieu}
            onChange={(e) => {
              setLieu(e.target.value);
              setErreurs((er) => ({ ...er, lieu: undefined }));
            }}
            aria-invalid={!!erreurs.lieu}
            aria-describedby={erreurs.lieu ? 'erreur-lieu' : undefined}
          >
            <option value="">Choisir une station</option>
            {choixStations.map((c) => (
              <option key={`${c.stationId}|${c.ligneId}`} value={`${c.stationId}|${c.ligneId}`}>
                {lieuDe(c)}
              </option>
            ))}
          </select>
          {erreurs.lieu && (
            <p id="erreur-lieu" className="signalement__erreur">
              {erreurs.lieu}
            </p>
          )}
        </div>

        {/* ----- Description ----- */}
        <div className="signalement__groupe">
          <label htmlFor="description" className="signalement__label">
            Description <span className="signalement__requis" aria-hidden="true">*</span>
            <span className="visually-hidden">(obligatoire)</span>
          </label>
          <div className="signalement__zone">
            <textarea
              id="description"
              ref={champDescription}
              className="signalement__champ signalement__texte"
              rows={4}
              maxLength={MAX_CARACTERES}
              value={description}
              placeholder="Ex. : ascenseur en panne côté quai direction Sud depuis ce matin."
              onChange={(e) => {
                setDescription(e.target.value);
                setErreurs((er) => ({ ...er, description: undefined }));
              }}
              aria-invalid={!!erreurs.description}
              aria-describedby={`compteur${erreurs.description ? ' erreur-description' : ''}`}
            />
            <span id="compteur" className="signalement__compteur">
              {description.length} / {MAX_CARACTERES}
              <span className="visually-hidden"> caractères</span>
            </span>
          </div>
          {erreurs.description && (
            <p id="erreur-description" className="signalement__erreur">
              {erreurs.description}
            </p>
          )}
        </div>

        {erreurs.envoi && (
          <p className="signalement__erreur" role="alert">
            {erreurs.envoi}
          </p>
        )}

        <button type="submit" className="bouton bouton--principal bouton--large bouton--publier">
          <Icon nom="envoyer" taille={22} />
          Publier
        </button>
      </form>
    </>
  );
}
