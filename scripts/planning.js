// Jours entre l'apprentissage et chaque révision
export const INTERVALLES = [1, 3, 6, 14, 29];

// Transforme une date en texte "AAAA-MM-JJ"
export function formaterDate(date) {
  const annee = date.getFullYear();
  const mois = String(date.getMonth() + 1).padStart(2, "0");
  const jour = String(date.getDate()).padStart(2, "0");
  return `${annee}-${mois}-${jour}`;
}

export function ajouterJours(dateTexte, nombre) {
  const [annee, mois, jour] = dateTexte.split("-").map(Number);
  // Les mois commencent à 0 en JavaScript
  return formaterDate(new Date(annee, mois - 1, jour + nombre));
}

export function calculerDates(dateDebut) {
  return INTERVALLES.map((n) => ajouterJours(dateDebut, n));
}
