# Portfolio Alessio Mangiullo

Reproduction de https://alessio-mangiullo.lovable.app/ en site statique, sans dépendance.

- `contenu/projets.json` : la liste des projets (titre, type, année, images, vidéos, textes, rôles, lien), dans l'ordre d'affichage.
- `contenu/site.json` : nom, e-mail et textes généraux.
- `public/` : images et vidéos (`medias/`), polices, `style.css`.
- `contenu/nom.json` : le nom, dessiné en tracés vectoriels d'après la police Neue Machina. Le fichier de police n'est pas dans le dépôt.
- `construire.mjs` : génère le site dans `dist/`.

Pour modifier le site : changer le contenu, puis lancer `node construire.mjs` (Node 18 ou plus).
Pour mettre en ligne : déposer le contenu de `dist/` chez n'importe quel hébergeur statique.

Sur GitHub, chaque modification de la branche `main` republie le site automatiquement (GitHub Pages, source « GitHub Actions »).

Pour ajouter des images à un projet, les copier dans `public/medias/` et mettre leur nom dans `image` (première image) et `galerie`. Pour une image verticale, `vignette` (facultatif) donne un recadrage 16:9 montré seulement dans la liste des projets.

Vidéos : dans `videos`, mettre `fichier` et `apercu` pour un fichier de `public/medias/`, ou `youtube` (identifiant de la vidéo) et `apercu` pour une vidéo YouTube.
