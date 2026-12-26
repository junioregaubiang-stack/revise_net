import { lireRevisions, enregistrerRevisions } from "./stockage.js";

// Regroupe les 5 révisions d'une même leçon
function grouperLecons(revisions) {
  const lecons = new Map();
  for (const r of revisions) {
    const cle = r.id.split("-")[0]; // début commun de l'id
    if (!lecons.has(cle)) {
      lecons.set(cle, { cle, titre: r.titre, total: 0, faites: 0 });
    }
    const lecon = lecons.get(cle);
    lecon.total++;
    if (r.fait) lecon.faites++;
  }
  return [...lecons.values()];
}

// Retire toutes les révisions d'une leçon, après confirmation
function supprimerLecon(lecon) {
  if (!confirm(`Supprimer « ${lecon.titre} » et ses révisions ?`)) return;
  try {
    enregistrerRevisions(lireRevisions()
      .filter((r) => r.id.split("-")[0] !== lecon.cle));
    location.reload(); // met toutes les listes à jour
  } catch (erreur) {
    console.error(erreur);
    alert("Impossible de supprimer la leçon.");
  }
}

function renommerLecon(lecon) {
  const titre = prompt("Nouveau titre :", lecon.titre)?.trim().slice(0, 80);
  if (!titre) return;
  try {
    enregistrerRevisions(lireRevisions().map((r) =>
      r.id.split("-")[0] === lecon.cle ? { ...r, titre } : r));
    location.reload();
  } catch (erreur) {
    console.error(erreur);
    alert("Impossible de modifier la leçon.");
  }
}

function creerListe(lecons, avecSuppression = false) {
  const liste = document.createElement("ul");
  for (const l of lecons) {
    const ligne = document.createElement("li");
    ligne.textContent = `${l.titre} (${l.faites}/${l.total})`;
    if (avecSuppression) {
      const bouton = document.createElement("button");
      bouton.type = "button";
      bouton.textContent = "Supprimer";
      bouton.addEventListener("click", () => supprimerLecon(l));
      const modifier = document.createElement("button");
      modifier.type = "button";
      modifier.textContent = "Modifier";
      modifier.addEventListener("click", () => renommerLecon(l));
      ligne.append(" ", modifier, " ", bouton);
    }
    liste.append(ligne);
  }
  return liste;
}

export function initLecons() {
  const toutes = document.querySelector("#liste-lecons");
  const progression = document.querySelector("#progression");
  if (!toutes && !progression) return;

  try {
    const lecons = grouperLecons(lireRevisions());

    if (toutes) {
      toutes.textContent = ""; // vide avant de redessiner
      toutes.append(lecons.length ? creerListe(lecons, true)
        : "Aucune leçon enregistrée.");
    }

    if (progression) {
      progression.textContent = "";
      const finie = (l) => l.faites === l.total;
      const groupes = [
        ["Pas encore révisées", (l) => l.faites === 0],
        ...[1, 2, 3, 4, 5].map((n) =>
          [`Révisées ${n} fois`, (l) => l.faites === n && !finie(l)]),
        ["Terminées", finie],
      ];
      for (const [nom, test] of groupes) {
        const choix = lecons.filter(test);
        const bloc = document.createElement("details");
        const titre = document.createElement("summary");
        titre.textContent = `${nom} : ${choix.length}`;
        bloc.append(titre, creerListe(choix));
        progression.append(bloc);
      }
    }
  } catch (erreur) {
    console.error(erreur);
    (toutes || progression).textContent =
      "Impossible de lire tes données.";
  }
}
