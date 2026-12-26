import { enregistrerProfil, enregistrerDispo,
  ouvrirSession } from "./stockage.js";
import { lireSaisieDispo } from "./disponibilites.js";
import { estInscrit } from "./garde.js";

const FORMAT_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const hexa = (octets) => [...new Uint8Array(octets)]
  .map((o) => o.toString(16).padStart(2, "0")).join("");

// Le mot de passe n'est jamais enregistré, seulement son empreinte
export async function empreindre(motDePasse, sel) {
  const encodeur = new TextEncoder();
  const cle = await crypto.subtle.importKey(
    "raw", encodeur.encode(motDePasse), "PBKDF2", false, ["deriveBits"]);
  return hexa(await crypto.subtle.deriveBits({
    name: "PBKDF2", hash: "SHA-256",
    salt: encodeur.encode(sel), iterations: 210000,
  }, cle, 256));
}

export function initInscription() {
  const form = document.querySelector("#form-inscription");
  if (!form) return;
  const message = document.querySelector("#message-inscription");
  const titre = document.querySelector("#numero-etape");
  const etapes = [...form.querySelectorAll(".etape")];
  const valeur = (id) => document.querySelector(`#${id}`).value.trim();
  let actuelle = 0;

  if (estInscrit()) {
    form.hidden = true;
    titre.hidden = true;
    message.textContent = "Tu as déjà un compte sur ce téléphone.";
    document.querySelector("#vers-tableau").hidden = false;
    return;
  }

  function montrer(n) {
    actuelle = n;
    etapes.forEach((e, i) => (e.hidden = i !== n));
    titre.textContent = `Étape ${n + 1} sur 3`;
    message.textContent = "";
  }

  // Renvoie le texte de l'erreur, ou rien si l'étape est correcte
  function verifier(n) {
    if (n === 0 && ["prenom", "nom", "pays", "ville"].some((i) => !valeur(i))) {
      return "Remplis les 4 champs.";
    }
    if (n === 1) {
      try { lireSaisieDispo(form); } catch (erreur) { return erreur.message; }
    }
    if (n === 2) {
      const mdp = document.querySelector("#mdp").value;
      if (!FORMAT_EMAIL.test(valeur("email"))) return "Adresse e-mail invalide.";
      if (mdp.length < 8) return "Mot de passe : 8 caractères minimum.";
      if (mdp !== document.querySelector("#mdp2").value) {
        return "Les deux mots de passe sont différents.";
      }
      if (!document.querySelector("#conditions").checked) {
        return "Accepte les conditions d’utilisation.";
      }
    }
    return "";
  }

  form.querySelectorAll(".retour").forEach((b) =>
    b.addEventListener("click", () => montrer(actuelle - 1)));

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const probleme = verifier(actuelle);
    if (probleme) {
      message.textContent = probleme;
      return;
    }
    if (actuelle < 2) return montrer(actuelle + 1);

    try {
      const sel = hexa(crypto.getRandomValues(new Uint8Array(16)));
      const empreinte = await empreindre(
        document.querySelector("#mdp").value, sel);
      enregistrerDispo(lireSaisieDispo(form));
      enregistrerProfil({
        prenom: valeur("prenom"), nom: valeur("nom"),
        pays: valeur("pays"), ville: valeur("ville"),
        fuseau: Intl.DateTimeFormat().resolvedOptions().timeZone,
        email: valeur("email"), sel, empreinte,
        conditionsAcceptees: new Date().toISOString(),
      });
      ouvrirSession();
      location.replace("tableau-de-bord.html");
    } catch (erreur) {
      console.error(erreur);
      message.textContent = "Impossible de créer le compte.";
    }
  });

  montrer(0);
}
