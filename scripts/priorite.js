import { ajouterJours } from "./planning.js";

export const MAX_PAR_JOUR = 5;

const lecon = (r) => r.id.split("-")[0];
const nombre = (liste, date) => liste.filter((r) => r.date === date).length;

// Premier jour non plein où cette leçon n'est pas déjà prévue
function jourLibre(liste, revision, possible) {
  let date = revision.date;
  while (!possible(date) || nombre(liste, date) >= MAX_PAR_JOUR ||
      liste.some((r) => r.date === date && lecon(r) === lecon(revision))) {
    date = ajouterJours(date, 1);
  }
  return date;
}

// Renvoie la liste complète avec les nouvelles révisions placées
export function placer(existantes, nouvelles, possible = () => true) {
  const liste = existantes.map((r) => ({ ...r })); // copie
  let precedente = "";

  for (const r of nouvelles) {
    const nouvelle = { ...r };

    if (nouvelle.mode === "manuel") {
      if (nombre(liste, nouvelle.date) >= MAX_PAR_JOUR) {
        // La dernière automatique ajoutée laisse sa place
        const autre = [...liste].reverse().find(
          (x) => x.date === nouvelle.date && x.mode === "auto" && !x.fait);
        if (!autre) {
          const erreur = new Error(
            `Le ${nouvelle.date} est complet : choisis un autre jour.`);
          erreur.name = "JourComplet";
          throw erreur;
        }
        autre.date = jourLibre(liste, autre, possible);
      }
    } else {
      // Garde les révisions dans l'ordre
      if (nouvelle.date <= precedente) {
        nouvelle.date = ajouterJours(precedente, 1);
      }
      nouvelle.date = jourLibre(liste, nouvelle, possible);
      precedente = nouvelle.date;
    }
    liste.push(nouvelle);
  }
  return liste;
}
