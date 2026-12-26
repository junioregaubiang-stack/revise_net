// Nom sous lequel les données sont rangées dans le navigateur
const CLE = "revisions";

// Renvoie la liste des révisions, ou une liste vide
export function lireRevisions() {
  const texte = localStorage.getItem(CLE);
  if (!texte) return [];
  const liste = JSON.parse(texte); // erreur si le texte est abîmé
  if (!Array.isArray(liste)) throw new Error("Données illisibles");
  return liste;
}

// Remplace la liste enregistrée
export function enregistrerRevisions(revisions) {
  localStorage.setItem(CLE, JSON.stringify(revisions));
}

// Ajoute de nouvelles révisions à celles qui existent
export function ajouterRevisions(nouvelles) {
  enregistrerRevisions([...lireRevisions(), ...nouvelles]);
}

// Profil : rangé à part des révisions
export function lireProfil() {
  return JSON.parse(localStorage.getItem("profil"));
}

export function enregistrerProfil(profil) {
  localStorage.setItem("profil", JSON.stringify(profil));
}

const SANS_CONTRAINTE = { jours: [], dates: [], creneaux: [] };

export function lireDispo() {
  return JSON.parse(localStorage.getItem("dispo")) ?? SANS_CONTRAINTE;
}

export function enregistrerDispo(dispo) {
  localStorage.setItem("dispo", JSON.stringify(dispo));
}

// Session : "1" quand la personne est connectée
export const sessionOuverte = () => localStorage.getItem("session") === "1";
export const ouvrirSession = () => localStorage.setItem("session", "1");
export const fermerSession = () => localStorage.removeItem("session");
