import React from "react";
import Layout from "@theme/Layout";
import NpcNameGenerator from "@site/src/components/NpcNameGenerator";

export default function NpcGeneratorPage() {
  return (
    <Layout
      title="Générateur de PNJ"
      description="Génère des noms de PNJ aléatoires"
    >
      <main className="container margin-vert--lg">
        <h1>Générateur de noms de PNJ</h1>
        <p>
          Choisis le sexe, une catégorie et le nombre de noms souhaités, puis
          clique sur « Générer ».
        </p>
        <NpcNameGenerator />
      </main>
    </Layout>
  );
}