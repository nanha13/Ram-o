import { Link } from 'react-router-dom';
import { nomCourt } from '../data/lignes';
import { Avatar } from '../components/Avatar';
import { Icon, type NomIcone } from '../components/Icon';
import { PageTitre } from '../components/PageTitre';
import { JOURS, usePreferences, type Preferences } from '../preferences/Preferences';
import { useSignalements } from '../preferences/Signalements';

/*
  ÉCRAN PROFIL — reproduit la photo envoyée par l'équipe.
  1. Carte du profil : photo (ou initiale), nom, e-mail, bouton « Modifier »
  2. Mes trajets : profil de voyage, lignes favorites, notifications
  3. Mon activité : mes signalements
  4. Application : affichage et lisibilité, confidentialité
  Chaque ligne ouvre un sous-écran (voir ProfilSousEcrans.tsx).
*/
export function Profil() {
  const { preferences: p } = usePreferences();
  const { signalements } = useSignalements();

  return (
    <>
      <PageTitre titre="Profil" />

      {/* ----- Carte du profil ----- */}
      <div className="carte carte-profil">
        <Avatar nom={p.nom} photo={p.photo} />
        <div className="carte-profil__texte">
          <h2 className="carte-profil__nom">{p.nom}</h2>
          {/* <wbr /> : si l'e-mail est trop long, il passe à la ligne avant le « @ » */}
          {p.email && (
            <p className="carte-profil__email">
              {p.email.split('@')[0]}
              {p.email.includes('@') && (
                <>
                  <wbr />@{p.email.split('@').slice(1).join('@')}
                </>
              )}
            </p>
          )}
        </div>
        <Link to="/profil/modifier" className="pilule-action" aria-label="Modifier mon profil">
          Modifier
        </Link>
      </div>

      <GroupeProfil
        titre="Mes trajets"
        lignes={[
          {
            lien: '/profil/voyage',
            icone: 'accessible',
            titre: 'Mon profil de voyage',
            sousTitre: p.eviteEscaliers ? 'J’évite les escaliers' : 'Aucune préférence',
          },
          {
            lien: '/profil/favoris',
            icone: 'etoile',
            iconePleine: true,
            titre: 'Mes lignes favorites',
            sousTitre: p.favoris.length > 0 ? p.favoris.map(nomCourt).join(', ') : 'Aucune ligne',
          },
          {
            lien: '/profil/notifications',
            icone: 'alertes',
            titre: 'Notifications',
            sousTitre: resumeNotifications(p),
          },
        ]}
      />

      <GroupeProfil
        titre="Mon activité"
        lignes={[
          {
            lien: '/profil/signalements',
            icone: 'appareil',
            titre: 'Mes signalements',
            sousTitre:
              signalements.length === 0
                ? 'Aucun signalement'
                : `${signalements.length} signalement${signalements.length > 1 ? 's' : ''}`,
          },
        ]}
      />

      <GroupeProfil
        titre="Application"
        lignes={[
          {
            lien: '/profil/affichage',
            icone: 'oeil',
            titre: 'Affichage et lisibilité',
            sousTitre: resumeAffichage(p),
          },
          {
            lien: '/profil/confidentialite',
            icone: 'bouclier',
            titre: 'Confidentialité',
            sousTitre: 'Données et sécurité',
          },
        ]}
      />
    </>
  );
}

/** « Activées · L, Ma, Me, J, V » ou « Désactivées ». */
function resumeNotifications(p: Preferences): string {
  if (!p.notificationsActives) return 'Désactivées';
  if (p.joursNotification.length === 0) return 'Activées · aucun jour choisi';
  if (p.joursNotification.length === 7) return 'Activées · tous les jours';
  return `Activées · ${p.joursNotification.map((j) => JOURS[j]).join(', ')}`;
}

/** Réglages d'affichage actifs, ex. « Contraste renforcé ». */
function resumeAffichage(p: Preferences): string {
  const actifs = [
    p.texteGrand && 'Texte plus grand',
    p.contrasteRenforce && 'Contraste renforcé',
    p.animationsReduites && 'Animations réduites',
  ].filter(Boolean);
  return actifs.length > 0 ? actifs.join(', ') : 'Réglages standard';
}

/* ---------- Un groupe de lignes (titre + carte) ---------- */
interface LigneProfil {
  lien: string;
  icone: NomIcone;
  iconePleine?: boolean;
  titre: string;
  sousTitre: string;
}

function GroupeProfil({ titre, lignes }: { titre: string; lignes: LigneProfil[] }) {
  const id = `groupe-${titre.toLowerCase().replace(/\s+/g, '-')}`;
  return (
    <section className="section" aria-labelledby={id}>
      <h2 id={id} className="titre-groupe">
        {titre}
      </h2>
      <ul className="carte liste-profil">
        {lignes.map((l) => (
          <li key={l.lien}>
            <Link to={l.lien} className="ligne-profil">
              <span className="ligne-profil__icone">
                <Icon nom={l.icone} taille={24} plein={l.iconePleine} />
              </span>
              <span className="ligne-profil__texte">
                <span className="ligne-profil__titre">{l.titre}</span>
                <span className="ligne-profil__sous-titre">{l.sousTitre}</span>
              </span>
              <Icon nom="chevron" taille={22} />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
