import clsx from 'clsx';
import Heading from '@theme/Heading';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';

import styles from './index.module.css';

/* ------------------------------------------------------------------ */
/* HomePage Feature                                                   */
/* ------------------------------------------------------------------ */


const FeatureList = [
  {
    title: 'Glossaire évolutif',
    description: (
      <>
        Chaque terme traduit est répertorié et relié à son équivalent anglais. Le glossaire s'enrichit au fil de la traduction pour garantir une terminologie cohérente dans l'ensemble des ouvrages.
      </>
    ),
  },
  {
    title: 'Sources citées',
    description: (
      <>
        Chaque passage indique l'ouvrage dont il est issu, en version originale ou française, afin que vous puissiez facilement retrouver la référence.
      </>
    ),
  },
  {
    title: 'Choix de traduction assumés',
    description: (
      <>
        Lorsqu'un terme ou une règle prête à interprétation, les choix retenus sont expliqués. Les différences avec la traduction française existante sont signalées lorsqu'elles apportent un éclairage utile.
      </>
    ),
  },
];

function Feature({title, description}) {
  return (
    <div className={clsx('col col--4')}>
      <div className="text--center padding-horiz--md">
        <Heading as="h3">{title}</Heading>
        <p>{description}</p>
      </div>
    </div>
  );
}

function HomepageFeatures() {
  return (
    <section className={styles.features}>
      <div className="container">
        <div className="row">
          {FeatureList.map((props, idx) => (
            <Feature key={idx} {...props} />
          ))}
        </div>
      </div>
    </section>
  );
}


/* ------------------------------------------------------------------ */
/* Sections                                                            */
/* ------------------------------------------------------------------ */

function Entete() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <header className={clsx('hero hero--primary', styles.heroBanner)}>
      <div className="container">
        <Heading as="h1" className="hero__title">{siteConfig.title}</Heading>
        <p className="hero__subtitle">{siteConfig.tagline}</p>
      </div>
    </header>
  );
}

function IntroSection() {
  return (
    <section className={styles.section} id="le-projet">
      <div className="container">
        <Heading as="h2" className={styles.sectionTitle}>Une traduction pour explorer Unisystem</Heading>
        <p className={styles.lede}>Que vous découvriez Unisystem ou que vous soyez déjà familier de <strong>Sorcellerie</strong> (<em>WitchCraft</em>) et <strong>Armageddon</strong>, ce site rassemble une traduction française des règles, accompagnée de notes, de références et d'un glossaire évolutif.</p>
        <p className={styles.lede}>L'objectif est simple : proposer une traduction claire, cohérente et fidèle aux ouvrages d'origine, tout en permettant à chacun de comprendre les choix effectués et de retrouver facilement les termes anglais lorsqu'ils sont utiles.</p>
        <p className={styles.lede}>Cette traduction est un travail amateur, réalisé par passion, sans but commercial.</p>
      </div>
    </section>
  );
}

function AutorisationSection() {
  return (
    <section className={styles.section} id="le-projet">
      <div className="container">
        <div className={styles.authGrid}>
          <div className={styles.letterCard}>
            <span className={styles.eyebrow}>Autorisation de l'auteur</span>
            <blockquote>
              « Vous avez définitivement ma bénédiction pour toute traduction
              que vous souhaitez réaliser des jeux Unisystem. Selon les
              termes de notre contrat, les droits sur les règles du jeu me
              sont revenus, Eden Studios ayant essentiellement cessé toute
              publication. »
            </blockquote>
            <p className={styles.letterMeta}>
              — C. J. Carella, par email, juillet 2026
            </p>
          </div>
          <div className={styles.stamp} aria-hidden="true">
            <span>
              Autorisé
              <span className={styles.stampYear}>par l'auteur</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

function OutroSection() {
  return (
    <section className={styles.section} id="le-projet">
      <div className="container">
        <Heading as="h2" className={styles.sectionTitle}>Pourquoi cette traduction ?</Heading>
          <p className={styles.lede}>Unisystem est un système de jeu d'une grande richesse, capable d'aborder aussi bien l'horreur contemporaine que l'action, l'occultisme ou l'apocalypse. Son univers, par bien des aspects, évoque celui de <em>Monde des Ténèbres</em> (<em>Vampire la mascarade</em>, <em>Loup-garou l'apocalypse</em>, <em>Mage : l'ascension</em>, etc.), tout en proposant sa propre identité et une mécanique particulièrement souple. Pourtant, il reste aujourd'hui difficile d'accès pour les joueurs francophones : les ouvrages sont anciens, parfois introuvables, et les traductions existantes sont incomplètes ou ne couvrent qu'une partie de la gamme.</p>
          <p className={styles.lede}>J'ai découvert Unisystem il y a une vingtaine d'années à travers plusieurs campagnes d'Armageddon. Depuis, il est devenu le système que j'ai le plus utilisé pour mener des parties et des campagnes de jeu de rôle. Au fil des années, j'ai accumulé les livres, les traductions officielles, les aides de jeu et les créations de la communauté, jusqu'à ressentir le besoin de réunir tout ce matériel au même endroit.</p>
          <p className={styles.lede}>Ce site est né de cette envie. Il rassemble une traduction fidèle des ouvrages originaux, mais aussi les éléments issus des anciennes traductions françaises et certains ajouts réalisés par des passionnés lorsque ceux-ci apportent un véritable intérêt en jeu. Chaque terme est vérifié, chaque choix de traduction est expliqué lorsque c'est nécessaire et chaque passage renvoie à sa source afin que chacun puisse retrouver le texte d'origine.</p>
          <p className={styles.lede}>Au-delà de ce travail de traduction, l'objectif est simple : disposer d'une référence unique, facile à consulter et agréable à utiliser, aussi bien pour préparer une partie que pour retrouver rapidement une règle en cours de jeu. Si ce site permet à de nouveaux joueurs de découvrir Unisystem, ou à d'anciens meneurs de replonger dans cet univers qui m'accompagne depuis tant d'années, alors ce projet aura pleinement atteint son but.</p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                               */
/* ------------------------------------------------------------------ */

export default function Home() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <Layout
      title={siteConfig.title}
      description={siteConfig.tagline}>
        <Entete />
        <IntroSection />
        <AutorisationSection />
        <HomepageFeatures />
        <OutroSection />
      <main className={styles.main}>
      </main>
    </Layout>
  );
}
