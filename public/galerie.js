// Galerie des pages de projet : flèches, miniatures, clavier et affichage en grand.
// Sans JavaScript, les médias restent accessibles en faisant défiler la piste.

// Vidéos YouTube : le lecteur ne se charge qu'au clic. Sans JavaScript, le lien ouvre YouTube.
document.querySelectorAll("[data-youtube]").forEach((lien) => lien.addEventListener("click", (ev) => {
  if (ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
  ev.preventDefault();
  const lecteur = document.createElement("iframe");
  lecteur.src = `https://www.youtube-nocookie.com/embed/${lien.dataset.youtube}?autoplay=1&rel=0`;
  lecteur.title = lien.getAttribute("aria-label");
  lecteur.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
  lecteur.referrerPolicy = "strict-origin-when-cross-origin";
  lecteur.allowFullscreen = true;
  lecteur.lien = lien;
  lien.replaceWith(lecteur);
  lecteur.focus();
}));
// Remettre l'aperçu arrête la lecture
const arreter = (vue) => {
  vue.querySelector("video")?.pause();
  const lecteur = vue.querySelector("iframe");
  lecteur?.replaceWith(lecteur.lien);
};

const galerie = document.querySelector(".galerie");
if (galerie) {
  const piste = galerie.querySelector(".piste");
  const vues = [...piste.children];
  const miniatures = [...galerie.querySelectorAll(".miniatures button")];
  const compteur = galerie.querySelector(".compteur");
  const doux = matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
  let actuel = 0;

  const marquer = (i) => {
    if (i !== actuel) arreter(vues[actuel]);
    actuel = i;
    compteur.textContent = `${i + 1} / ${vues.length}`;
    miniatures.forEach((m, j) => (j === i ? m.setAttribute("aria-current", "true") : m.removeAttribute("aria-current")));
    const m = miniatures[i], bande = m.parentElement;
    bande.scrollTo({ left: m.offsetLeft - (bande.clientWidth - m.offsetWidth) / 2, behavior: doux });
  };
  const aller = (i, comportement = doux) => {
    const cible = (i + vues.length) % vues.length;
    piste.scrollTo({ left: cible * piste.clientWidth, behavior: Math.abs(cible - actuel) > 1 ? "instant" : comportement });
    marquer(cible);
  };

  // Suit aussi le défilement au doigt, une fois le mouvement terminé
  const suivre = () => {
    const i = Math.round(piste.scrollLeft / piste.clientWidth);
    if (i !== actuel) marquer(i);
  };
  let attente;
  if ("onscrollend" in window) piste.addEventListener("scrollend", suivre);
  else piste.addEventListener("scroll", () => { clearTimeout(attente); attente = setTimeout(suivre, 250); });
  addEventListener("resize", () => piste.scrollTo({ left: actuel * piste.clientWidth, behavior: "instant" }));
  miniatures.forEach((m, i) => m.addEventListener("click", () => aller(i)));

  // Affichage en grand
  const grand = document.querySelector(".grand");
  const cadre = grand.querySelector(".grand-image");
  const image = cadre.querySelector("img");
  const images = vues.map((v) => v.querySelector("button > img"));
  const montrer = (i) => {
    cadre.classList.remove("zoom");
    image.src = images[i].src;
    image.alt = images[i].alt;
    aller(i, "instant");
  };
  const tourner = (sens) => {
    if (!grand.open) return aller(actuel + sens);
    let i = actuel;
    do i = (i + sens + vues.length) % vues.length; while (!images[i]);
    montrer(i);
  };
  images.forEach((img, i) => img?.parentElement.addEventListener("click", () => { montrer(i); grand.showModal(); }));
  image.addEventListener("click", () => { cadre.classList.toggle("zoom"); cadre.scrollTop = 0; });
  cadre.addEventListener("click", (ev) => ev.target === cadre && grand.close());
  grand.querySelector(".fermer").addEventListener("click", () => grand.close());
  document.querySelectorAll("[data-sens]").forEach((b) => b.addEventListener("click", () => tourner(Number(b.dataset.sens))));
  addEventListener("keydown", (ev) => {
    if (ev.target.closest?.("video") || ev.altKey || ev.ctrlKey || ev.metaKey) return;
    if (ev.key === "ArrowLeft") tourner(-1);
    else if (ev.key === "ArrowRight") tourner(1);
    else return;
    ev.preventDefault();
  });
  galerie.classList.add("active");
}
