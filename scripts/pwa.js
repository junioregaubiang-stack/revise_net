// Active l'installation sur l'écran d'accueil et l'usage hors ligne
export function initPwa() {
  if (!("serviceWorker" in navigator)) return;
  navigator.serviceWorker
    .register(new URL("../sw.js", import.meta.url))
    .catch((erreur) => console.warn("Hors ligne indisponible", erreur));
}
