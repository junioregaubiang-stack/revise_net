import { lireProfil, sessionOuverte } from "./stockage.js";

export function estInscrit() {
  try {
    return Boolean(lireProfil()?.empreinte);
  } catch (erreur) {
    console.error(erreur);
    return false;
  }
}

// Les pages marquées data-protege demandent une connexion
export function accesAutorise() {
  if (document.body.dataset.protege === undefined) return true;
  if (estInscrit() && sessionOuverte()) return true;
  location.replace(estInscrit() ? "connexion.html" : "inscription.html");
  return false;
}
