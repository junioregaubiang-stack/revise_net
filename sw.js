// Réseau d'abord (toujours la dernière version), copie si hors ligne
const CACHE = "revisenet-v1";

self.addEventListener("fetch", (event) => {
  const requete = event.request;
  if (requete.method !== "GET" ||
      !requete.url.startsWith(self.location.origin)) return;
  event.respondWith(
    fetch(requete).then((reponse) => {
      if (reponse.ok) {
        const copie = reponse.clone();
        event.waitUntil(caches.open(CACHE)
          .then((cache) => cache.put(requete, copie)));
      }
      return reponse;
    }).catch(async () =>
      (await caches.match(requete)) ?? Response.error())
  );
});
