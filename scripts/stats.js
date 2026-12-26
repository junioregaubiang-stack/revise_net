import { lireRevisions } from "./stockage.js";
import { formaterDate } from "./planning.js";

// Chiffres clés en haut du tableau de bord
export function initStats() {
  const tableau = document.querySelector("#tableau-de-bord");
  if (!tableau) return;
  try {
    const revisions = lireRevisions();
    const jour = formaterDate(new Date());
    const aFaire = revisions.filter((r) => !r.fait && r.date <= jour);
    const chiffres = [
      ["À réviser", aFaire.length],
      ["Leçons", new Set(revisions.map((r) => r.id.split("-")[0])).size],
      ["Faites", revisions.filter((r) => r.fait).length],
    ];
    const bloc = document.createElement("div");
    bloc.className = "stats";
    for (const [nom, valeur] of chiffres) {
      const carte = document.createElement("div");
      const nombre = document.createElement("strong");
      nombre.textContent = valeur;
      carte.append(nombre, nom);
      bloc.append(carte);
    }
    tableau.prepend(bloc);
  } catch (erreur) {
    console.error(erreur);
  }
}
