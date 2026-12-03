# sohsylvain.dev — v7

Mon site, tenu comme un cahier de release : une version par année de métier depuis mon premier
vrai poste (v1 = 2020) ; avant, des versions mineures v0.x.
Astro pour les pages, Vue pour les quelques îlots interactifs, et une seule source de
contenu qui nourrit le site **et** le CV.

## Lancer

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # site statique dans dist/
npm run cv:pdf     # après le build : imprime /cv en PDF (public/sylvain-soh-cv.pdf)
```

`cv:pdf` utilise Google Chrome sans interface (chemin modifiable avec `CHROME_PATH`).
Le PDF est versionné dans `public/` : pas besoin de Chrome sur le serveur de déploiement.

## Mettre à jour le contenu

Tout le texte vit dans `src/content/`, jamais dans les composants :

| Fichier | Sert à |
| --- | --- |
| `profil.yaml` | identité, contact, liens, **version courante** (`7.2`) et date de mise à jour, résumé et outils du CV |
| `accueil.yaml` | textes de l'accueil : accroche, notes de version, roadmap |
| `changelog.yaml` | une entrée par version (v0.1 → v7), rangées par année : `ajoute`, `ameliore`, `corrige`, `retire`, `prevu` |
| `parcours.yaml` | expériences (entreprise, freelance) et formations du CV |
| `projets.yaml` | projets perso (accueil et CV), captures de SIPA |
| `etudes.yaml` | études de cas (`/sipa`, `/cegid`) : constat, décision, résultat, croquis |
| `apropos.yaml` | page À propos : voyages, setup |
| `carnet/*.md` | articles du carnet ; `brouillon: true` = caché, `brouillon: false` + `date` = publié |

Les liens s'écrivent `[texte](url)`. La typographie française (apostrophes, espaces fines
avant `: ; ! ?`, nombres) est appliquée automatiquement.

Pour une nouvelle mise à jour : ajouter l'entrée dans `changelog.yaml`, monter `version`
et `majLe` dans `profil.yaml`, puis `npm run build && npm run cv:pdf`.

## Structure

- `src/components/Ligne.astro` : la ligne du cahier (marge + corps, filet rouge)
- `src/components/main/` : le stylo bleu (souligné, cercle, flèches)
- `src/components/vue/` : îlots Vue — bulle de version, menu mobile, copie de l'e-mail
- `src/assets/dessins/` : autoportrait et signature au trait (SVG)
