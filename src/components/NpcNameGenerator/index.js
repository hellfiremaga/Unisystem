import React, { useMemo, useState } from "react";
import { categories, firstNames, surnames } from "@site/src/data/npcNames";
import styles from "./styles.module.css"; 

const GENDER_OPTIONS = [
  { id: "any", label: "Peu importe" },
  { id: "M", label: "Homme" },
  { id: "F", label: "Femme" },
];

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

/**
 * Tire une catégorie au hasard parmi celles disponibles,
 * en excluant les catégories vides.
 */
function pickRandomCategoryId() {
  const validIds = categories
    .map((c) => c.id)
    .filter((id) => {
      const entry = firstNames[id];
      return entry && (entry.M?.length || entry.F?.length);
    });
  return pickRandom(validIds);
}

/**
 * Construit un nom pour une catégorie et un genre donnés.
 * Si le genre demandé n'a pas de prénoms disponibles dans cette
 * catégorie, on bascule automatiquement sur l'autre genre disponible.
 */
function buildName(categoryId, genderChoice) {
  const pool = firstNames[categoryId] || { M: [], F: [] };

  let gender = genderChoice;
  if (gender === "any") {
    const genders = [];
    if (pool.M?.length) genders.push("M");
    if (pool.F?.length) genders.push("F");
    gender = pickRandom(genders);
  } else if (!pool[gender]?.length) {
    gender = gender === "M" ? "F" : "M";
  }

  const first = pickRandom(pool[gender] || []);
  const surnameList = surnames[categoryId] || [];
  const last = surnameList.length ? pickRandom(surnameList) : null;

  return {
    first,
    last,
    gender,
    categoryId,
  };
}

export default function NpcNameGenerator() {
  const [gender, setGender] = useState("any");
  const [categoryId, setCategoryId] = useState("any");
  const [count, setCount] = useState(5);
  const [results, setResults] = useState([]);
  const [hasGenerated, setHasGenerated] = useState(false);

  const categoryLabel = useMemo(() => {
    const map = new Map(categories.map((c) => [c.id, c.label]));
    return (id) => map.get(id) || id;
  }, []);

  function handleGenerate() {
    const generated = Array.from({ length: count }, () => {
      const chosenCategory =
        categoryId === "any" ? pickRandomCategoryId() : categoryId;
      return buildName(chosenCategory, gender);
    });
    setResults(generated);
    setHasGenerated(true);
  }

  return (
    <div className={styles.sheet}>
      <div className={styles.sheetHeader}>
        <span className={styles.stamp}>PNJ</span>
        <h3 className={styles.sheetTitle}>Générateur de noms</h3>
      </div>

      <div className={styles.controls}>
        <label className={styles.field}>
          <span className={styles.fieldLabel}>Sexe</span>
          <select
            className={styles.select}
            value={gender}
            onChange={(e) => setGender(e.target.value)}
          >
            {GENDER_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className={styles.field}>
          <span className={styles.fieldLabel}>Catégorie</span>
          <select
            className={styles.select}
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            <option value="any">Peu importe</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label}
              </option>
            ))}
          </select>
        </label>

        <label className={styles.field}>
          <span className={styles.fieldLabel}>Nombre</span>
          <select
            className={styles.select}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
          >
            {[3, 5, 8, 10].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>

        <button className={styles.button} onClick={handleGenerate}>
          Générer
        </button>
      </div>

      <div className={styles.results}>
        {!hasGenerated && (
          <p className={styles.empty}>
            Choisis tes paramètres, puis clique sur « Générer ».
          </p>
        )}

        {hasGenerated && results.length === 0 && (
          <p className={styles.empty}>
            Aucun nom disponible pour ces critères — vérifie ta base de
            données.
          </p>
        )}

        {results.map((r, i) => (
          <div className={styles.resultRow} key={i}>
            <span className={styles.resultIndex}>{i + 1}</span>
            <span className={styles.resultName}>
              {r.first}
              {r.last ? ` ${r.last}` : ""}
            </span>
            <span className={styles.resultMeta}>
              {r.gender === "M" ? "♂" : "♀"} · {categoryLabel(r.categoryId)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}