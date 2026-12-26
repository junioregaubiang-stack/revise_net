import { lireProfil, ouvrirSession, fermerSession,
  sessionOuverte } from "./stockage.js";
import { empreindre } from "./inscription.js";
import { estInscrit } from "./garde.js";

export function initConnexion() {
  const form = document.querySelector("#form-connexion");
  if (!form) return;
  if (estInscrit() && sessionOuverte()) {
    location.replace("tableau-de-bord.html");
    return;
  }
  const message = document.querySelector("#message-connexion");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = document.querySelector("#email-connexion").value.trim();
    const mdp = document.querySelector("#mdp-connexion").value;
    // Après 5 essais ratés : une minute d'attente
    const essais = Number(localStorage.getItem("essais") ?? 0);
    const attente = Number(localStorage.getItem("attente") ?? 0);
    if (Date.now() < attente) {
      message.textContent = "Trop d’essais. Attends une minute.";
      return;
    }
    try {
      if (!estInscrit()) {
        message.textContent = "Aucun compte sur ce téléphone.";
        return;
      }
      const profil = lireProfil();
      const correct = email.toLowerCase() === profil.email.toLowerCase()
        && await empreindre(mdp, profil.sel) === profil.empreinte;
      if (!correct) {
        const n = essais + 1;
        localStorage.setItem("essais", n % 5);
        if (n >= 5) localStorage.setItem("attente", Date.now() + 60000);
        message.textContent = "E-mail ou mot de passe incorrect.";
        return;
      }
      localStorage.removeItem("essais");
      ouvrirSession();
      location.replace("tableau-de-bord.html");
    } catch (erreur) {
      console.error(erreur);
      message.textContent = "Connexion impossible.";
    }
  });
}

// Ajoute le bouton au menu des pages réservées
export function initDeconnexion() {
  if (document.body.dataset.protege === undefined) return;
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.textContent = "Déconnexion";
  bouton.addEventListener("click", () => {
    fermerSession();
    location.replace("../index.html");
  });
  document.querySelector("header nav").append(bouton);
}
