import React from 'react';
import styles from './styles.module.css';

/**
 * Composant pour afficher un jet de dés dans le texte.
 *
 * Usage dans un fichier .mdx :
 *
 *   import { Roll } from '@site/src/components/Roll';
 *
 *   une épreuve de <Roll>Volonté + Art de Guérison mentale</Roll>
 *   un <Roll difficulty="difficile">Volonté</Roll>
 *   un <Roll difficulty="simple">Perception</Roll>
 *
 * L'émote 🎲 est ajoutée automatiquement. Le prop "difficulty"
 * est optionnel et insère "test [difficulté] de" avant le contenu,
 * avec une pastille de couleur pour repérer la difficulté d'un coup d'œil.
 */


/* à ajouter dans le vide si jamais je veux retrouver des "test simple de"
      {difficulty && (
        <span className={styles.difficulty}>test {difficulty} de </span>
      )}
*/

export function Roll({ children, difficulty }) {
  return (
    <span className={styles.roll} data-difficulty={difficulty || undefined}>
      <span className={styles.dice} aria-hidden="true">🎲</span>

      <span className={styles.value}>{children}</span>
    </span>
  );
}

export default Roll;