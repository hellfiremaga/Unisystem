import React from 'react';
import styles from './styles.module.css';

/* -------------------------------------------------------------------- */
/* Sous-composants "données" : ils ne rendent rien eux-mêmes, ils sont   */
/* lus par <FichePerso> via React.Children et servent juste à décrire   */
/* les lignes du tableau dans le MDX (syntaxe déclarative, cf README).  */
/* Les attributs primaires/secondaires sont désormais fixes et gérés    */
/* directement par <FichePerso> (voir plus bas) : plus besoin de        */
/* <Attribut/>.                                                         */
/* -------------------------------------------------------------------- */

export function Qualite() {
  return null;
}
Qualite.ficheType = 'qualite';

export function Defaut() {
  return null;
}
Defaut.ficheType = 'defaut';

export function Competence() {
  return null;
}
Competence.ficheType = 'competence';

export function Pouvoir() {
  return null;
}
Pouvoir.ficheType = 'pouvoir';

/* -------------------------------------------------------------------- */
/* Pentacle : image fournie par l'utilisateur, en deux variantes        */
/* (claire / sombre) qui basculent automatiquement avec le thème        */
/* Docusaurus (attribut data-theme sur <html>). Pas de currentColor     */
/* possible ici car ce sont des images bitmap, donc on prépare deux     */
/* fichiers en amont plutôt qu'un seul recoloré en CSS.                 */
/* -------------------------------------------------------------------- */

function Pentacle({ className }) {
  return (
    <span className={`${styles.pentacleWrap} ${className || ''}`}>
      <img
        src="/Unisystem/img/Witchcraft/pentacle-light.png"
        alt="Pentacle"
        className={`${styles.pentacleImg} ${styles.pentacleImgClair}`}
      />
      <img
        src='/Unisystem/img/Witchcraft/pentacle-dark.png'
        alt=""
        aria-hidden="true"
        className={`${styles.pentacleImg} ${styles.pentacleImgSombre}`}
      />
    </span>
  );
}

/* -------------------------------------------------------------------- */
/* Petits blocs réutilisables                                           */
/* -------------------------------------------------------------------- */

function CadreOrne({ className = '', children }) {
  return (
    <div className={`${styles.cadreOrne} ${className}`}>
      <span className={`${styles.coin} ${styles.coinHG}`} />
      <span className={`${styles.coin} ${styles.coinHD}`} />
      <span className={`${styles.coin} ${styles.coinBG}`} />
      <span className={`${styles.coin} ${styles.coinBD}`} />
      {children}
    </div>
  );
}

function ChampTexte({ label, valeur }) {
  return (
    <div className={styles.champLigne}>
      <span className={styles.champLabel}>{label}</span>
      <span className={styles.champValeur}>{valeur}</span>
    </div>
  );
}

function AttributItem({ nom, valeur }) {
  return (
    <div className={styles.attributItem}>
      <span className={styles.attributNom}>{nom}</span>
      <span className={styles.attributValeur}>{valeur}</span>
    </div>
  );
}

function LigneListe({ nom, valeur }) {
  // Une ligne "vide" (ex. <Pouvoir/> sans props, pour laisser un blanc à
  // remplir à la main) est un peu plus haute qu'une ligne normale, pour
  // se comporter comme les emplacements vierges de la fiche originale.
  const estVide = !nom && !valeur;
  return (
    <div
      className={`${styles.ligneListe} ${estVide ? styles.ligneListeBlanc : ''}`}
    >
      <span className={styles.ligneNom}>{nom}</span>
      <span className={styles.ligneValeur}>{valeur}</span>
    </div>
  );
}

function Colonne({ titre, sousTitre, items }) {
  return (
    <div className={styles.colonneListe}>
      <div className={styles.enteteListe}>
        <span className={styles.titreListe}>{titre}</span>
        <span className={styles.sousTitreListe}>{sousTitre}</span>
      </div>
      {items.map((it, i) => (
        <LigneListe key={i} nom={it.nom} valeur={it.valeur} />
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------- */
/* Attributs primaires / secondaires : fixes, ne se déclarent plus via  */
/* des enfants <Attribut/>, on passe simplement leur valeur en prop à   */
/* <FichePerso/>. L'ordre ci-dessous reproduit l'appariement de la      */
/* fiche originale (ex. Force/Intelligence sur la même ligne).          */
/* -------------------------------------------------------------------- */

const ATTRIBUTS_PRIMAIRES = [
  { label: 'Force', prop: 'force' },
  { label: 'Intelligence', prop: 'intelligence' },
  { label: 'Dexterité', prop: 'dexterite' },
  { label: 'Perception', prop: 'perception' },
  { label: 'Constitution', prop: 'constitution' },
  { label: 'Volonté', prop: 'volonte' },
];

const ATTRIBUTS_SECONDAIRES = [
  { label: 'Points de vie', prop: 'pointsDeVie' },
  { label: "Points d'endurance", prop: 'pointsEndurance' },
  { label: "Réserve d'essence", prop: 'reserveEssence' },
  { label: "Réserve de corruption", prop: 'reserveCorruption' },
  { label: 'Vitesse', prop: 'vitesse' },
];

/* -------------------------------------------------------------------- */
/* Composant principal                                                  */
/* -------------------------------------------------------------------- */

export default function FichePerso({
  nom = '',
  association = '',
  concept = '',
  type = '',
  esprit = false,
  niveauCanalisation = '',
  pointsTotal = '',
  pointsDepenses = '',
  pointsRestants = '',
  // Attributs primaires
  force = '',
  dexterite = '',
  constitution = '',
  intelligence = '',
  perception = '',
  volonte = '',
  // Attributs secondaires
  pointsDeVie = '',
  pointsEndurance = '',
  vitesse = '',
  reserveEssence = '',
  reserveCorruption = '',
  children,
}) {
const valeursAttributs = {
  force,
  dexterite,
  constitution,
  intelligence,
  perception,
  volonte,
  pointsDeVie,
  pointsEndurance,
  vitesse,
  reserveEssence,
  reserveCorruption,
};
const attributsSecondairesVisibles = ATTRIBUTS_SECONDAIRES
  .filter(
    (a) =>
      (!esprit || a.prop !== 'pointsEndurance') &&
      (
        !['reserveEssence', 'reserveCorruption'].includes(a.prop) ||
        (
          valeursAttributs[a.prop] !== '' &&
          valeursAttributs[a.prop] !== null &&
          valeursAttributs[a.prop] !== undefined
        )
      )
  )
  .map((a) => {
    if (esprit) {
      if (a.prop === 'pointsDeVie') {
        return { ...a, label: 'Essence vitale' };
      }

      if (a.prop === 'reserveEssence') {
        return { ...a, label: 'Essence énergétique' };
      }
    }

    return a;
  });

  const qualites = [];
  const defauts = [];
  const competences = [];
  const pouvoirs = [];

  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child)) return;
    const t = child.type && child.type.ficheType;
    const p = child.props;
    if (t === 'qualite') {
      qualites.push({ nom: p.nom, valeur: p.point });
    } else if (t === 'defaut') {
      defauts.push({ nom: p.nom, valeur: p.point });
    } else if (t === 'competence') {
      competences.push({ nom: p.nom, valeur: p.niveau });
    } else if (t === 'pouvoir') {
      pouvoirs.push({ nom: p.nom, valeur: p.niveau });
    }
  });

  // Le mot affiché verticalement à droite de la fiche (ex. "Gifted").
  const lettres = type.split('');

  const afficherPoints = [pointsTotal, pointsDepenses, pointsRestants].some(
    (v) => v !== '' && v !== null && v !== undefined
  );

  return (
    <div className={styles.fiche}>
      <div className={styles.ligneHaut}>
        <div className={styles.pentacleBox}>
          <Pentacle className={styles.pentacleSvg} />
        </div>

        <div className={styles.identiteBox}>
          <ChampTexte label="Nom" valeur={nom} />
          <ChampTexte label="Congrégation" valeur={association} />
          <ChampTexte label="Concept" valeur={concept} />
        </div>

        <CadreOrne className={styles.canalisationBox}>
          <div className={styles.canalisationTitre}>
            Canalisation
            <br />
            d'essence
          </div>
          <div className={styles.canalisationValeur}>{niveauCanalisation}</div>
        </CadreOrne>

        <div className={styles.typeVertical} aria-label={type}>
          {lettres.map((l, i) => (
            <span key={i}>{l}</span>
          ))}
        </div>
      </div>

      {afficherPoints && (
        <CadreOrne className={styles.pointsBox}>
          <span className={styles.pointsLabel}>Points de personnage</span>
          <span className={styles.pointsChamp}>{pointsTotal}</span>
          <span className={styles.pointsLabel}>Dépensé</span>
          <span className={styles.pointsChamp}>{pointsDepenses}</span>
          <span className={styles.pointsLabel}>Restant</span>
          <span className={styles.pointsChamp}>{pointsRestants}</span>
        </CadreOrne>
      )}

      <div className={styles.ligneAttributs}>
        <CadreOrne className={styles.attributsBox}>
          <h4 className={styles.titreSection}>Attributs primaires</h4>
          <div className={styles.grilleAttributs}>
            {ATTRIBUTS_PRIMAIRES.map((a) => (
              <AttributItem
                key={a.prop}
                nom={a.prop}
                valeur={valeursAttributs[a.prop]}
              />
            ))}
          </div>
        </CadreOrne>

        <CadreOrne className={styles.attributsBox}>
          <h4 className={styles.titreSection}>Attributs secondaires</h4>
          <div className={`${styles.grilleAttributs} ${styles.grilleAttributsSecondaire}`}>
            {attributsSecondairesVisibles.map((a) => (
              <AttributItem
                key={a.prop}
                nom={a.label}
                valeur={valeursAttributs[a.prop]}
              />
            ))}
          </div>
        </CadreOrne>
      </div>

      <div className={styles.ligneListes}>
        <Colonne titre="Qualités" sousTitre="Point" items={qualites} />
        <Colonne titre="Défauts" sousTitre="Point" items={defauts} />
      </div>

      <div className={styles.ligneListes}>
        <Colonne titre="Compétence" sousTitre="Niveau" items={competences} />
        <Colonne titre="Pouvoir" sousTitre="Niveau" items={pouvoirs} />
      </div>
    </div>
  );
}