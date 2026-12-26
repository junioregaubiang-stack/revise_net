import { formaterDate } from "./planning.js";
import { lireRevisions, enregistrerRevisions } from "./stockage.js";

// Trie par date, puis par heure
function trier(liste) {
  return liste.sort((a, b) =>
    (a.date + a.heure).localeCompare(b.date + b.heure));
}

function marquerFaite(id) {
  const revisions = lireRevisions().map((r) =>
    r.id === id ? { ...r, fait: true } : r);
  enregistrerRevisions(revisions);
}

// Page "Aujourd'hui"
function afficherJour() {
  const liste = document.querySelector("#liste-du-jour");
  if (!liste) return;
  const zoneDate = document.querySelector("#date-du-jour");
  const vide = document.querySelector("#message-vide");
  const aujourdhui = formaterDate(new Date());

  try {
    const aFaire = trier(lireRevisions()
      .filter((r) => !r.fait && r.date <= aujourdhui));
    zoneDate.textContent = aujourdhui;
    liste.textContent = ""; // vide avant de redessiner
    vide.hidden = aFaire.length > 0;
    liste.closest("table").hidden = aFaire.length === 0;

    for (const r of aFaire) {
      const ligne = liste.insertRow();
      const retard = r.date < aujourdhui ? " (en retard)" : "";
      ligne.insertCell().textContent = r.heure;
      ligne.insertCell().textContent = r.titre + retard;

      const bouton = document.createElement("button");
      bouton.textContent = "Fait";
      bouton.addEventListener("click", () => {
        try {
          marquerFaite(r.id);
          afficherJour();
        } catch (erreur) {
          console.error(erreur);
          zoneDate.textContent = "Impossible d'enregistrer.";
        }
      });

      ligne.insertCell().append(bouton);
    }
  } catch (erreur) {
    console.error(erreur);
    vide.hidden = true;
    zoneDate.textContent = "Impossible de lire tes données.";
  }
}

// Page "Planning"
function afficherPlanning() {
  const corps = document.querySelector("#liste-planning");
  if (!corps) return;

  try {
    const aVenir = trier(lireRevisions().filter((r) => !r.fait));
    corps.textContent = "";
    for (const r of aVenir) {
      const ligne = corps.insertRow();
      for (const valeur of [r.date, r.titre, r.heure, r.mode]) {
        ligne.insertCell().textContent = valeur;
      }
    }
  } catch (erreur) {
    console.error(erreur);
    corps.textContent = "";
    corps.insertRow().insertCell().textContent =
      "Impossible de lire tes données.";
  }
}

export function initAffichage() {
  afficherJour();
  afficherPlanning();
}
