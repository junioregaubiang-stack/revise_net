import { formaterDate } from "./planning.js";
import { lireRevisions } from "./stockage.js";

// Protège les caractères spéciaux du format agenda
const proteger = (texte) => texte.replace(/[\\;,]/g, "\\$&");

// Construit le texte d'un fichier agenda (.ics)
export function creerAgenda(revisions) {
  const maintenant = new Date().toISOString()
    .replace(/[-:]/g, "").slice(0, 15) + "Z";

  const evenements = revisions.map((r) => [
    "BEGIN:VEVENT",
    `UID:${r.id}@revise-net`,
    `DTSTAMP:${maintenant}`,
    `DTSTART:${r.date.replace(/-/g, "")}T${r.heure.replace(":", "")}00`,
    "DURATION:PT30M",
    `SUMMARY:Réviser : ${proteger(r.titre)}`,
    "BEGIN:VALARM",
    "TRIGGER:PT0M",
    "ACTION:DISPLAY",
    "DESCRIPTION:Révision",
    "END:VALARM",
    "END:VEVENT",
  ].join("\r\n"));

  return ["BEGIN:VCALENDAR", "VERSION:2.0",
    "PRODID:-//revise-net//FR", ...evenements,
    "END:VCALENDAR"].join("\r\n");
}

// Lien qui ouvre un événement prérempli dans Google Agenda
export function lienGoogle(r) {
  const debut = new Date(`${r.date}T${r.heure}`);
  const fin = new Date(debut.getTime() + 30 * 60000);
  const format = (d) => formaterDate(d).replace(/-/g, "") + "T" +
    d.toTimeString().slice(0, 5).replace(":", "") + "00";
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `Réviser : ${r.titre}`,
    dates: `${format(debut)}/${format(fin)}`,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

function afficherLiens() {
  const liste = document.querySelector("#liste-google");
  if (!liste) return;
  try {
    const aujourdhui = formaterDate(new Date());
    for (const r of lireRevisions()) {
      if (r.fait || r.date < aujourdhui) continue;
      const lien = document.createElement("a");
      lien.href = lienGoogle(r);
      lien.target = "_blank";
      lien.textContent = `${r.date} : ${r.titre} → Google Agenda`;
      const ligne = document.createElement("li");
      ligne.append(lien);
      liste.append(ligne);
    }
  } catch (erreur) {
    console.error(erreur);
    liste.textContent = "Impossible de lire tes données.";
  }
}

export function initRappel() {
  afficherLiens();
  const bouton = document.querySelector("#bouton-agenda");
  if (!bouton) return; // seulement sur la page Planning
  const message = document.querySelector("#message-agenda");

  bouton.addEventListener("click", () => {
    try {
      const aujourdhui = formaterDate(new Date());
      const aVenir = lireRevisions()
        .filter((r) => !r.fait && r.date >= aujourdhui);
      if (!aVenir.length) {
        message.textContent = "Aucune révision à venir.";
        return;
      }
      const fichier = new Blob([creerAgenda(aVenir)],
        { type: "text/calendar" });
      const lien = document.createElement("a");
      lien.href = URL.createObjectURL(fichier);
      lien.download = "revisions.ics";
      lien.click();
      message.textContent =
        "Ouvre revisions.ics dans tes téléchargements.";
    } catch (erreur) {
      console.error(erreur);
      message.textContent = "Impossible de créer le fichier.";
    }
  });
}
