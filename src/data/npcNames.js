/**
 * Base de données de noms pour le générateur de PNJ.
 *
 * COMMENT REMPLIR CE FICHIER :
 *
 * 1. `categories` liste les groupes parmi lesquels on peut piocher
 *    (maisons, régions, espèces, factions... adapte au découpage de ta série).
 *    - `id`   : identifiant technique, sans espace (ex: "maison-nord")
 *    - `label`: ce qui est affiché dans le menu déroulant
 *
 * 2. `firstNames` contient, pour chaque id de catégorie, les prénoms
 *    disponibles séparés par genre ("M" et "F"). Tu peux mettre autant
 *    de prénoms que tu veux, et les listes n'ont pas besoin d'avoir
 *    la même longueur entre M et F.
 *
 * 3. `surnames` contient, pour chaque id de catégorie, une liste de
 *    noms de famille (pas de distinction de genre nécessaire).
 *    Si une catégorie n'a pas de nom de famille (juste un prénom,
 *    comme certains PNJ), laisse le tableau vide : [].
 *
 * Le générateur pioche un prénom et un nom de famille indépendamment
 * l'un de l'autre (dans la même catégorie), pour maximiser le nombre
 * de combinaisons possibles plutôt que de rejouer des couples déjà
 * existants dans la série.
 */

export const categories = [
  { id: "buffy", label: "Buffy contre les vampires" },
  { id: "dr-house", label: "Dr House" },
  { id: "lost", label: "Lost : les disparus" },
  { id: "bast", label: "Liste de noms de chat cool"}
];

export const firstNames = {
  "buffy": {
    M: ["Rupert", "Xander", "Alexander", "Daniel", "Wesley", "Charles", "Oz", "Spike", "Angel", "Liam", "Giles", "Quentin", "Robin", "Jonathan", "Warren", "Andrew", "Riley", "Graham", "Parker", "Larry", "Caleb", "Ethan", "Mister", "Connor", "Doyle", "Lindsey", "Lorne", "Gunn", "Hamilton", "Holtz"],
    F: ["Buffy", "Willow", "Cordelia", "Faith", "Tara", "Anya", "Dawn", "Joyce", "Jenny", "Drusilla", "Harmony", "Lilah", "Fred", "Winifred", "Illyria", "Glory", "Kennedy", "Kendra", "Snyder", "Maggie", "Darla", "Kate", "Anne", "Nina", "Eve", "Justine", "Tracy", "Amanda"]
  },
  "dr-house": {
    M: ["Gregory", "James", "Robert", "Eric", "Jameson", "Michael", "Stuart", "Lawrence", "Mark", "David", "Wilson", "Lucas", "Henry", "Jeffrey", "Richard", "Thomas", "Samuel", "Daniel", "Andrew", "Charles", "Christopher", "Adam", "Evan", "Peter", "George", "Victor", "Brian", "Martin"],
    F: ["Lisa", "Allison", "Jennifer", "Remy", "Amber", "Cameron", "Martha", "Jessica", "Megan", "Samantha", "Rachel", "Rebecca", "Emily", "Sarah", "Julia", "Nora", "Elaine", "Claire", "Laura", "Natalie", "Erin", "Helen", "Katherine", "Michelle"]
  },
  "lost": {
    M: ["Jack", "John", "James", "Benjamin", "Richard", "Charles", "Daniel", "Desmond", "Miles", "Frank", "Ethan", "Boone", "Sayid", "Hugo", "Aaron", "Michael", "Walt", "Charlie", "Matthew", "Julian", "Martin", "Kelvin", "Roger", "Tom", "Mikhail", "Jacob", "Christian", "Pierre", "George", "Anthony", "Elliot", "Nathan", "Caleb", "Victor", "Samuel", "Adam", "Henry", "Marcus", "Noah"],
    F: ["Kate", "Claire", "Juliet", "Sun", "Shannon", "Rose", "Ana", "Libby", "Danielle", "Charlotte", "Naomi", "Penny", "Eloise", "Ilana", "Alex", "Sarah", "Rachel", "Nora", "Emily", "Caroline", "Martha", "Laura", "Rebecca", "Diana", "Helen", "Megan", "Natalie", "Alice", "Julia"]
  },
  "bast": {
    M: ["Cookie", "Domino", "Felix", "Flocon", "Grisou", "Milo", "Minou", "Minuit", "Mistigri", "Nyx", "Pantoufle", "Patapouf", "Ponpon", "Salem", "Tigrou", "Volt", "Willow"],
    F: ["Ardoise", "Baghera", "Bella", "Brindille", "Câline", "Chausette", "Cléo", "Éclipse", "Ficelle", "Fripouille", "Fumée", "Grisette", "Luna", "Neko", "Plume", "Vanille"],
  },
};

export const surnames = {
  "buffy": ["Summers", "Giles", "Rosenberg", "Harris", "Chase", "Lehane", "Maclay", "Jenkins", "Osbourne", "Kendall", "Wyndam-Pryce", "Burkle", "Lockley", "Wood", "Mears", "Travers", "Calderash", "Masters", "Devereaux", "Morgan", "McDonald", "Pryce", "Holtz", "Harvelle", "Mills", "Lorne", "Smythe", "Foster", "Carter", "Parker", "Hawthorne", "Whitmore", "Ashford", "Blackwell", "Grayson", "Mercer"],
  "dr-house": ["House", "Wilson", "Cuddy", "Foreman", "Chase", "Cameron", "Hadley", "Taub", "Kutner", "Adams", "Park", "Nolan", "Volakis", "Masters", "Thorne", "Sacks", "Brennan", "Markovic", "Cole", "Barton", "Whitner", "Warner", "Greene", "Miller", "Harris", "Parker", "Morgan", "Reed", "Carter", "Bennett", "Foster", "Hayes", "Murphy", "Collins", "Dawson"],
  "lost": ["Alpert", "Linus", "Locke", "Shephard", "Ford", "Hume", "Kwon", "Burke", "Sawyer", "Reyes", "Jarrah", "Pace", "Austen", "Littleton", "Widmore", "Hawking", "Faraday", "Straume", "Lapidus", "Friendly", "Bakunin", "Keamy", "Inman", "Goodwin", "Goodspeed", "Chang", "Fayette", "Lewis", "Dorrit", "Paik", "Brennan", "Rousseau", "Bernard", "Stanton", "Burton", "Martin", "Henderson", "Cooper", "Tanner", "Crawford", "Reynolds", "Miller", "Morgan", "Hayes", "Cole", "Walker", "Dawson", "Carson"],
  "bast": [],
};