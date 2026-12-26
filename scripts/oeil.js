// Les boutons "œil" montrent ou cachent un mot de passe
export function initOeil() {
  document.querySelectorAll(".oeil").forEach((bouton) =>
    bouton.addEventListener("click", () => {
      const champ = document.querySelector(`#${bouton.dataset.champ}`);
      const montrer = champ.type === "password";
      champ.type = montrer ? "text" : "password";
      bouton.textContent = montrer ? "🙈" : "👁";
      bouton.setAttribute("aria-pressed", String(montrer));
    }));
}
