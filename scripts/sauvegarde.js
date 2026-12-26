import { lireRevisions, enregistrerRevisions,
  lireDispo, enregistrerDispo } from "./stockage.js";

// Refuse un fichier qui n'a pas la forme attendue
export function verifierSauvegarde(donnees) {
  const revisionOk = (r) => typeof r?.id === "string"
    && typeof r.titre === "string"
    && /^\d{4}-\d{2}-\d{2}$/.test(r.date)
    && /^\d{2}:\d{2}$/.test(r.heure)
    && ["auto", "manuel"].includes(r.mode)
    && typeof r.fait === "boolean";
  const d = donnees?.dispo;
  return Array.isArray(donnees?.revisions)
    && donnees.revisions.every(revisionOk)
    && [d?.jours, d?.dates, d?.creneaux].every(Array.isArray)
    && d.creneaux.every(Array.isArray);
}

export function initSauvegarde() {
  const bouton = document.querySelector("#bouton-exporter");
  if (!bouton) return;
  const fichier = document.querySelector("#fichier-importer");
  const message = document.querySelector("#message-sauvegarde");

  bouton.addEventListener("click", () => {
    try {
      // Ni e-mail ni mot de passe dans le fichier
      const texte = JSON.stringify(
        { revisions: lireRevisions(), dispo: lireDispo() });
      const lien = document.createElement("a");
      lien.href = URL.createObjectURL(
        new Blob([texte], { type: "application/json" }));
      lien.download = "revisenet-sauvegarde.json";
      lien.click();
      message.textContent = "Sauvegarde téléchargée.";
    } catch (erreur) {
      console.error(erreur);
      message.textContent = "Impossible de sauvegarder.";
    }
  });

  fichier.addEventListener("change", async () => {
    try {
      const donnees = JSON.parse(await fichier.files[0].text());
      if (!verifierSauvegarde(donnees)) throw new Error("Format inconnu");
      if (!confirm("Remplacer tes leçons actuelles par ce fichier ?")) return;
      enregistrerRevisions(donnees.revisions);
      enregistrerDispo(donnees.dispo);
      location.reload();
    } catch (erreur) {
      console.error(erreur);
      message.textContent = "Ce fichier n’a pas pu être restauré.";
    } finally {
      fichier.value = ""; // permet de rechoisir le même fichier
    }
  });
}
