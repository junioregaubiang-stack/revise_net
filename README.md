# ReviseNet

Planning de révision espacée (J+1, J+3, J+6, J+14, J+29).

## Organisation
- `index.html` : accueil public ; `page/` : les autres pages
- `styles/style.css` : apparence
- `scripts/` : un fichier par responsabilité
  - données : `stockage`, `sauvegarde`
  - règles : `planning`, `priorite`, `disponibilites`
  - compte : `inscription`, `connexion`, `garde`, `profil`, `oeil`
  - écran : `formulaire`, `affichage`, `lecons`, `stats`, `menu`, `rappel`
  - démarrage : `main`, `pwa`
- `sw.js`, `manifest.webmanifest` : installation et hors ligne

## Limites
Les comptes et les données restent dans le navigateur. Le mot de passe
ne remplace pas la sécurité d'un serveur.
