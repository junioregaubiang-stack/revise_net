// Construit le menu ☰ de toutes les pages à un seul endroit
export function initMenu() {
  const nav = document.querySelector("header nav");
  if (!nav) return;

  const connecte = document.body.dataset.protege !== undefined;
  const accueil = document.body.dataset.racine !== undefined;
  const dossier = accueil ? "page/" : "";

  let liens;
  if (connecte) {
    liens = [["tableau-de-bord.html", "Tableau de bord"],
      ["planning.html", "Planning"], ["ajouter.html", "Ajouter"]];
  } else {
    liens = [[`${dossier}inscription.html`, "Inscription"],
      [`${dossier}connexion.html`, "Connexion"]];
    if (!accueil) liens.unshift(["../index.html", "Accueil"]);
  }

  nav.textContent = "";
  for (const [adresse, nom] of liens) {
    const lien = document.createElement("a");
    lien.href = adresse;
    lien.textContent = nom;
    if (location.pathname.endsWith(adresse)) {
      lien.setAttribute("aria-current", "page");
    }
    nav.append(lien);
  }

  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.className = "bouton-menu";
  bouton.textContent = "☰";
  bouton.setAttribute("aria-label", "Menu");
  bouton.setAttribute("aria-expanded", "false");
  // Voile sombre derrière le panneau : le toucher ferme le menu
  const voile = document.createElement("div");
  voile.className = "voile";

  function ouvrir(etat) {
    nav.classList.toggle("ouvert", etat);
    voile.classList.toggle("ouvert", etat);
    bouton.textContent = etat ? "✕" : "☰";
    bouton.setAttribute("aria-expanded", String(etat));
  }

  bouton.addEventListener("click",
    () => ouvrir(!nav.classList.contains("ouvert")));
  voile.addEventListener("click", () => ouvrir(false));
  nav.addEventListener("click", () => ouvrir(false));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") ouvrir(false);
  });

  nav.classList.add("tiroir");
  nav.before(bouton);
  nav.after(voile);
}
