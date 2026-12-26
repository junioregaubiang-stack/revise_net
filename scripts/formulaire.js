import { calculerDates, formaterDate } from "./planning.js";
import { lireRevisions, enregistrerRevisions, lireDispo } from "./stockage.js";
import { jourPossible, heureLibre } from "./disponibilites.js";
import { placer } from "./priorite.js";

export function initFormulaire() {
  const form = document.querySelector("#form-ajout");
  if (!form) return; // cette page n'a pas de formulaire

  const champTitre = document.querySelector("#titre");
  const champHeure = document.querySelector("#heure");
  const message = document.querySelector("#confirmation");

  form.addEventListener("submit", (event) => {
    event.preventDefault(); // empêche le rechargement de la page

    const titre = champTitre.value.trim();
    if (!titre) {
      message.textContent = "Écris un titre.";
      return;
    }

    const aujourdhui = formaterDate(new Date());
    const manuel =
      document.querySelector("#mode-manuel")?.checked ?? false;
    let dates;

    if (manuel) {
      // Dates remplies, sans doublon, dans l'ordre
      const saisies = [...document.querySelectorAll(".date-choisie")]
        .map((champ) => champ.value)
        .filter(Boolean);
      dates = [...new Set(saisies)].sort();
      if (!dates.length || dates[0] < aujourdhui) {
        message.textContent =
          "Choisis au moins une date, à partir d’aujourd’hui.";
        return;
      }
    } else {
      dates = calculerDates(aujourdhui);
    }

    // En manuel, on peut laisser l'application compléter
    const choisies = manuel ? dates : [];
    let autos = manuel ? [] : dates;
    if (manuel && document.querySelector("#completer")?.checked) {
      autos = calculerDates(aujourdhui);
      for (const d of choisies) { // retire la date auto la plus proche
        if (!autos.length) break;
        const ecart = (x) => Math.abs(new Date(x) - new Date(d));
        autos.splice(autos.indexOf(
          [...autos].sort((x, y) => ecart(x) - ecart(y))[0]), 1);
      }
    }

    try {
      const dispo = lireDispo();
      const heure = heureLibre(champHeure.value, dispo);
      if (!heure) {
        message.textContent = "Aucune heure libre. Rien n’a été ajouté.";
        return;
      }
      const creer = (date, mode, i) => ({
        id: `${numero}-${i}`, titre, date, heure, mode, fait: false,
      });
      const numero = Date.now();
      const revisions = [
        ...choisies.map((d, i) => creer(d, "manuel", i)),
        ...autos.map((d, i) => creer(d, "auto", choisies.length + i)),
      ];
      const liste = placer(lireRevisions(), revisions,
        (date) => jourPossible(date, dispo));
      enregistrerRevisions(liste);
      const prevues = liste.slice(-revisions.length).map((r) => r.date).sort();
      message.textContent =
        `« ${titre} » ajouté : ${prevues.join(", ")} à ${heure}`;
      champTitre.value = "";
    } catch (erreur) {
      console.error(erreur);
      message.textContent = erreur.name === "JourComplet"
        ? erreur.message + " Rien n’a été ajouté."
        : "Impossible d’enregistrer. Rien n’a été ajouté.";
    }
  });
}
