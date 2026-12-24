import { initFormulaire } from "./formulaire.js";
import { initAffichage } from "./affichage.js";
import { initLecons } from "./lecons.js";
import { initRappel } from "./rappel.js";
import { initProfil } from "./profil.js";
import { initDisponibilites } from "./disponibilites.js";

import { accesAutorise } from "./garde.js";
import { initInscription } from "./inscription.js";
import { initConnexion, initDeconnexion } from "./connexion.js";
import { initOeil } from "./oeil.js";
import { initSauvegarde } from "./sauvegarde.js";
import { initMenu } from "./menu.js";

function afficher() {
  initAffichage();
  initLecons();
}

if (accesAutorise()) {
  initMenu(); // avant initDeconnexion
  initFormulaire();
  initRappel();
  initProfil();
  initDisponibilites();
  initInscription();
  initConnexion();
  initDeconnexion();
  initOeil();
  initSauvegarde();
  afficher();
  // Met les listes à jour quand on change de section
  window.addEventListener("hashchange", afficher);
}