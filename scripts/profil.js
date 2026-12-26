import { lireProfil } from "./stockage.js";

export function initProfil() {
  const salutation = document.querySelector("#salutation");
  if (salutation) {
    salutation.textContent = `Bonjour ${lireProfil().prenom}`;
  }
}
