import { lireDispo, enregistrerDispo } from "./stockage.js";

const minutes = (h) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3));
const texte = (m) => [Math.floor(m / 60), m % 60]
  .map((n) => String(n).padStart(2, "0")).join(":");

export function jourPossible(date, dispo) {
  const [a, m, j] = date.split("-").map(Number);
  const jourSemaine = new Date(a, m - 1, j).getDay(); // 0 = dimanche
  return !dispo.jours.includes(jourSemaine) && !dispo.dates.includes(date);
}

// Première demi-heure libre à partir de l'heure souhaitée
export function heureLibre(souhaitee, dispo) {
  for (let i = 0; i < 1440; i += 15) {
    const debut = (minutes(souhaitee) + i) % 1440;
    const occupe = dispo.creneaux.some(([de, a]) =>
      debut < minutes(a) && debut + 30 > minutes(de));
    if (!occupe && debut >= 360 && debut <= 1350) return texte(debut);
  }
  return null; // aucune place entre 06:00 et 23:00
}

// Lit les champs d'un formulaire et vérifie la saisie
export function lireSaisieDispo(form) {
  const jours = [...form.querySelectorAll(".jour-occupe")]
    .filter((c) => c.checked).map((c) => Number(c.value));
  const fins = [...form.querySelectorAll(".fin")];
  const creneaux = [...form.querySelectorAll(".debut")]
    .map((c, i) => [c.value, fins[i].value])
    .filter(([de, a]) => de || a);
  const dates = [...form.querySelectorAll(".date-occupee")]
    .map((c) => c.value).filter(Boolean);
  if (jours.length === 7) throw new Error("Laisse au moins un jour libre.");
  if (creneaux.some(([de, a]) => !de || !a || de >= a)) {
    throw new Error("Chaque créneau doit avoir un début avant sa fin.");
  }
  return { jours, creneaux, dates };
}

export function initDisponibilites() {
  const form = document.querySelector("#form-dispo");
  if (!form) return;
  const message = document.querySelector("#message-dispo");
  const cases = [...form.querySelectorAll(".jour-occupe")];
  const dates = [...form.querySelectorAll(".date-occupee")];
  const debuts = [...form.querySelectorAll(".debut")];
  const fins = [...form.querySelectorAll(".fin")];

  try { // réaffiche ce qui est déjà enregistré
    const d = lireDispo();
    cases.forEach((c) => (c.checked = d.jours.includes(Number(c.value))));
    dates.forEach((c, i) => (c.value = d.dates[i] ?? ""));
    d.creneaux.forEach(([de, a], i) => {
      debuts[i].value = de;
      fins[i].value = a;
    });
  } catch (erreur) {
    console.error(erreur);
    message.textContent = "Disponibilités illisibles : enregistre-les à nouveau.";
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    let saisie;
    try {
      saisie = lireSaisieDispo(form);
    } catch (erreur) {
      message.textContent = erreur.message;
      return;
    }
    try {
      enregistrerDispo(saisie);
      message.textContent = "Disponibilités enregistrées.";
    } catch (erreur) {
      console.error(erreur);
      message.textContent = "Impossible d’enregistrer.";
    }
  });
}
