# Espace Campagnes

Les coffres sont de véritables contenus chiffrés, pas des pages simplement masquées. Le site GitHub Pages reste public, et les archives chiffrées sont téléchargeables par tous. Utilise donc une phrase secrète aléatoire et longue, réservée à chaque coffre (5 à 6 mots aléatoires ou un mot de passe généré par un gestionnaire).

## Créer un coffre

Après avoir récupéré les changements et installé les dépendances avec npm ci, exécute depuis la racine du dépôt :

    npm run campagne:init -- mj

Cette commande crée un dossier local ignoré par Git :

    campagnes-privees/
      mj/
        Accueil.md
        personnages/
        scenarios/
        notes/

Rédige les fichiers Markdown (.md ou .mdx sans composants React) dans ces dossiers. Les tables, listes, titres, citations, blocs de code et cases à cocher sont compatibles. Les encadrés Docusaurus (note, tip, info, warning, caution, danger) sont aussi pris en charge, avec ou sans titre personnalisé, par exemple :

```md
:::info[TL;DR]
- Un résumé en quelques points.
:::
```

Tu peux inclure des images PNG, JPG, GIF ou WebP stockées à l'intérieur du même coffre, avec des liens relatifs normaux, par exemple ![Portrait](../images/portrait.png). Les images sont aussi chiffrées. Les liens relatifs vers d'autres Markdown du même coffre et les liens vers /docs/ sont pris en charge.

Le composant FichePerso et ses enfants Qualite, Defaut, Competence et Pouvoir sont pris en charge avec des valeurs littérales (texte, nombres, booléens). Les imports ne sont pas exécutés. Les balises MDX de mise en forme courantes (span, div, br, etc.) acceptent les classes CSS littérales et les attributs texte title/id. Les autres composants React, expressions dynamiques, HTML brut et PDF ne sont pas pris en charge. Les fichiers _category_ sont ignorés. La limite est de 20 Mo de sources par coffre.

## Chiffrer et publier

    npm run campagne:chiffrer -- mj

Choisis le mot de passe dans le terminal (la saisie n'est pas affichée, et il n'est pas transmis au site). La confirmation est demandée uniquement lors de la création d'un coffre ou du changement de son mot de passe (--rotate). Pour un coffre existant, une seule saisie suffit : son mot de passe actuel est vérifié avant le chiffrement. Le script crée uniquement :

    static/campagne-data/index.json
    static/campagne-data/mj.json

Vérifie les fichiers préparés avec git status, puis ajoute uniquement les fichiers chiffrés :

    git add static/campagne-data/
    git commit -m "Mise à jour du coffre MJ"
    git push

La page Campagnes du site permet de sélectionner le coffre et de le déverrouiller. Elle ne stocke pas le mot de passe dans les cookies, le stockage local ni l'URL. Le contenu reste en mémoire pendant la consultation et est abandonné lorsque tu verrouilles la page ou la quittes.

## Plusieurs niveaux d'accès

Crée un coffre distinct avec son propre mot de passe pour chaque groupe, par exemple :

    npm run campagne:init -- joueurs
    npm run campagne:chiffrer -- joueurs
    npm run campagne:init -- joueur-1
    npm run campagne:chiffrer -- joueur-1

Les identifiants de coffres sont publics ; choisis des identifiants neutres. Les titres, chemins, documents et images sont chiffrés. Le MJ ne reçoit pas automatiquement les données du coffre d'un joueur : garde ses mots de passe si nécessaire.

Ne place pas une fiche privée dans le coffre commun. Pour mettre à jour un coffre existant, modifie ses fichiers locaux et relance la commande de chiffrement avec son mot de passe actuel. Pour changer le mot de passe :

    npm run campagne:chiffrer -- mj --rotate

Attention : les anciennes versions chiffrées restent disponibles dans l'historique Git. Un ancien mot de passe peut toujours déverrouiller ces versions. Ne publie jamais de fichier en clair, même temporairement, et ne force pas l'ajout du dossier privé. Garde une sauvegarde privée de tes sources (elles ne sont pas sauvegardées par GitHub). Le chiffrement ne protège pas contre un appareil compromis, un code du site modifié par un tiers, ni un lecteur autorisé qui copie le contenu.

## Documents partagés

Crée les coffres destinataires avec campagne:init, puis crée le fichier local campagnes-privees/partages.yml :

```yaml
partages:
  - fichier: mj/personnages/Maximus.mdx
    coffres:
      - maximus
```

Le document reste dans son coffre source et apparaît dans partages/mj/personnages/ du coffre destinataire. Seuls les documents explicitement listés sont copiés : les images et autres documents liés ne sont pas transférés automatiquement. Aucun partage transitif. Les liens relatifs vers les autres documents du coffre source ne fonctionnent pas automatiquement.

    npm run campagne:chiffrer -- all

Tous les coffres locaux sont reconstruits ; leurs mots de passe sont demandés séparément avant l'écriture des archives. La commande de chiffrement d'un seul coffre tient également compte des partages entrants, mais ne reconstruit pas les autres coffres. Pour synchroniser tous les destinataires, utilise all.

Les mots de passe restent soumis à 8 caractères minimum et 3 catégories sur 4. Retirer un partage puis reconstruire le coffre retire le document de la version actuelle, pas de l'historique Git ni des copies déjà obtenues.

## Technique

AES-256-GCM (IV aléatoire de 96 bits et tag de 128 bits), PBKDF2-HMAC-SHA-256 (600000 itérations, sel aléatoire de 128 bits). Web Crypto pour le chiffrement local et le déchiffrement dans le navigateur. Les Markdown sont analysés localement avec les dépendances Markdown présentes dans le package-lock.json Docusaurus. Aucun code MDX ou HTML brut n'est exécuté ; FichePerso est reconstruit à partir de données déclaratives ; les images externes ne sont pas chargées.

Tests :

    npm run campagne:test
