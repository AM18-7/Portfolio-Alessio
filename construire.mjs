// Génère le site dans dist/ à partir de contenu/ et public/ : node construire.mjs
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync } from "node:fs";

const racine = new URL("./", import.meta.url);
const lire = (f) => JSON.parse(readFileSync(new URL(f, racine), "utf8"));
const site = lire("contenu/site.json");
const projets = lire("contenu/projets.json");
const dist = new URL("dist/", racine);
// La page 404 peut s'afficher à n'importe quelle adresse : ses liens partent de la racine du site
const base = process.env.CHEMIN_BASE === undefined ? "" : `${process.env.CHEMIN_BASE.replace(/\/$/, "")}/`;

const e = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const nomComplet = `${site.prenom} ${site.nom}`;
const icone = (d) => `<svg class="icone" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const gauche = icone("m12 19-7-7 7-7M19 12H5");
const hautDroite = icone("M7 7h10v10M7 17 17 7");
// Le nom est dessiné en tracés vectoriels (Neue Machina), pour ne pas publier le fichier de police
const traces = lire("contenu/nom.json");
const mot = (t, classe) => `<svg class="mot ${classe}" viewBox="0 -705 ${t.largeur} 705" style="width:${t.largeur / 1000}em" aria-hidden="true"><path d="${t.trace}"/></svg>`;
// avant : texte à garder collé au prénom, comme « d' »
const dessin = (prenom, avant = "") => `<span class="nom"><span class="colle">${e(avant)}<span role="img" aria-label="${e(nomComplet)}">${mot(prenom, "plein")}</span></span> ${mot(traces.nom, "contour")}</span>`;
const [, accroche, colle] = site.accroche.match(/^(.*\s)?(\S*)$/);

// r = chemin relatif vers la racine du site ("" ou "../")
const document_ = ({ titre, description, r = "", corps }) => `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(titre)}</title>
<meta name="author" content="${e(nomComplet)}">
<meta name="description" content="${e(description)}">
<meta property="og:title" content="${e(titre)}">
<meta property="og:description" content="${e(description)}">
<meta property="og:type" content="website">
<link rel="icon" href="data:,">
<link rel="stylesheet" href="${r}style.css">
</head>
<body>
${corps}
</body>
</html>
`;

const cadre = (r, actif, main) => {
  const liens = [...Object.entries(site.categories).map(([c, v]) => [c, `projets-${c}.html`, v.menu]), ["contact", "contact.html", "Contact"]];
  return `<div class="cadre">
<header class="entete">
<a class="retour" href="${r}index.html">${gauche}Accueil</a>
${dessin(traces.prenom)}
<nav class="menu" aria-label="Pages">
${liens.map(([c, href, t]) => `<a href="${r}${href}"${c === actif ? ' class="actif"' : ""}>${e(t)}</a>`).join("\n")}
</nav>
</header>
${main}
</div>`;
};

const vignette = (p, i) => `<li><a class="projet" href="projets/${p.slug}.html"><figure>
${p.image ? `<img src="medias/${p.image}" alt="${e(p.titre)}" width="1200" height="675"${i < 2 ? "" : ' loading="lazy"'}>` : ""}
<figcaption><p class="titre">${e(p.titre)}</p><p class="infos"><span class="violet">${e(p.type)}</span><span class="discret">${e(p.annee)}</span></p></figcaption>
</figure></a></li>`;

const pageProjet = (p) => {
  const media = p.videos.length
    ? `<ul class="videos">${p.videos.map((v, i) => `<li><video src="../medias/${v.fichier}" poster="../medias/${v.apercu}" width="1200" height="675" controls playsinline preload="none" aria-label="${e(p.titre)}, vidéo ${i + 1}"></video></li>`).join("\n")}</ul>`
    : p.image
      ? `<img class="principal" src="../medias/${p.image}" alt="${e(p.titre)}" width="1200" height="675">`
      : `<div class="principal vide" aria-hidden="true"></div>`;
  const galerie = p.galerie.length
    ? `<ul class="grille galerie">${p.galerie.map((g, i) => `<li><img src="../medias/${g}" alt="${e(p.titre)}, photo ${i + 2}" width="1200" height="675" loading="lazy"></li>`).join("\n")}</ul>`
    : "";
  const textes = p.textes.length ? `<div class="textes">${p.textes.map((t) => `<p>${e(t)}</p>`).join("\n")}</div>` : "";
  const details = p.roles.length || p.lien
    ? `<div class="cote">${p.roles.length ? `<p class="discret">Mon rôle</p><ul class="roles">${p.roles.map((t) => `<li>${e(t)}</li>`).join("")}</ul>` : ""}
${p.lien ? `<a class="lien" href="${e(p.lien)}" target="_blank" rel="noreferrer">Voir le projet${hautDroite}</a>` : ""}</div>`
    : "";
  return `<main class="page">
<a class="retour" href="../projets-${p.categorie}.html">${gauche}${e(site.categories[p.categorie].titre)}</a>
<h1 class="grand-titre">${e(p.titre)}<span class="violet">.</span></h1>
<p class="meta"><span class="violet">${e(p.type)}</span><span class="discret">${e(p.annee)}</span></p>
${textes}
${media}
${galerie}
${details}
</main>`;
};

// Vérifie les données avant d'écrire quoi que ce soit
const slugs = new Set();
for (const p of projets) {
  if (slugs.has(p.slug)) throw new Error(`Projet en double : ${p.slug}`);
  slugs.add(p.slug);
  if (!site.categories[p.categorie]) throw new Error(`Catégorie inconnue pour ${p.slug} : ${p.categorie}`);
  for (const f of [p.image, ...p.galerie, ...p.videos.flatMap((v) => [v.fichier, v.apercu])])
    if (f && !existsSync(new URL(`public/medias/${f}`, racine))) throw new Error(`Fichier manquant pour ${p.slug} : public/medias/${f}`);
}

rmSync(dist, { recursive: true, force: true });
cpSync(new URL("public/", racine), dist, { recursive: true });
mkdirSync(new URL("projets/", dist), { recursive: true });
const ecrire = (f, page) => writeFileSync(new URL(f, dist), document_(page));

ecrire("index.html", {
  titre: `${nomComplet} — Portfolio`, description: site.description,
  corps: `<main class="accueil">
<h1>${e(accroche ?? "")}${dessin(traces.prenomSerre, colle)}</h1>
<div class="choix">
${Object.entries(site.categories).map(([c, v]) => `<a class="bouton" href="projets-${c}.html">${e(v.titre)}</a>`).join("\n")}
</div>
</main>`,
});
for (const [c, v] of Object.entries(site.categories))
  ecrire(`projets-${c}.html`, {
    titre: `${v.titre} — ${nomComplet}`, description: v.description,
    corps: cadre("", c, `<main class="page">
<h1 class="invisible">${e(v.titre)}</h1>
<ul class="grille">
${projets.filter((p) => p.categorie === c).map(vignette).join("\n")}
</ul>
</main>`),
  });
for (const p of projets)
  ecrire(`projets/${p.slug}.html`, {
    titre: `${p.titre} — ${nomComplet}`, r: "../",
    description: p.textes[0] ?? `${p.type} — ${site.categories[p.categorie].menu}, ${p.annee}.`,
    corps: cadre("../", p.categorie, pageProjet(p)),
  });
ecrire("contact.html", {
  titre: `Contact — ${nomComplet}`, description: `Contacter ${nomComplet} par e-mail.`,
  corps: cadre("", "contact", `<main class="contact">
<h1 class="grand-titre">Contact<span class="violet">.</span></h1>
<p>${e(site.contact)}</p>
<a class="lien" href="mailto:${e(site.email)}">${e(site.email)}${hautDroite}</a>
</main>`),
});
ecrire("404.html", {
  titre: `Page introuvable — ${nomComplet}`, description: "Page introuvable.", r: base,
  corps: cadre(base, "", `<main class="introuvable"><h1>Cette page n'existe pas.</h1><a class="violet" href="${base}index.html">Retour à l'accueil</a></main>`),
});
console.log(`${projets.length} projets générés dans dist/`);
