// Source unique du contenu : le site ET le CV lisent ces collections.
// Pour mettre à jour le site, on édite les fichiers de src/content/, jamais les composants.
import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

const lien = z.object({ texte: z.string(), href: z.string() });

// Type d'entrée façon changelog
const typeEntree = z.enum(['ajoute', 'ameliore', 'corrige', 'retire', 'prevu']);

// D'où vient une ligne : on ne mélange pas le poste, les clients et les projets perso.
const cadre = z.enum(['entreprise', 'freelance', 'perso', 'formation', 'benevolat']);

const entree = z.object({
  type: typeEntree,
  cadre: cadre.optional(),
  texte: z.string(), // accepte les liens [texte](url)
  note: z.string().optional(), // annotation manuscrite
  lien: lien.optional(),
  source: z.string().optional(), // mention discrète à droite (ex. « Cegid Solidaire »)
});

const profil = defineCollection({
  loader: file('src/content/profil.yaml'),
  schema: z.object({
    nom: z.string(),
    titre: z.string(),
    cible: z.string(),
    version: z.string(),
    majLe: z.coerce.date(),
    email: z.string(),
    telephone: z.string(),
    lieu: z.string(),
    mentions: z.array(z.string()),
    site: z.string(),
    liens: z.array(z.object({ nom: z.string(), href: z.string() })),
    resume: z.string(),
    outils: z.array(z.string()),
  }),
});

const accueil = defineCollection({
  loader: file('src/content/accueil.yaml'),
  schema: z.object({
    titre: z.string(),
    titreSouligne: z.string(),
    noteMain: z.string(),
    sousTitre: z.string(),
    photo: z.object({ alt: z.string(), legende: z.string() }),
    notes: z.object({ marge: z.string(), titre: z.string(), entrees: z.array(entree) }),
    parcours: z.object({ marge: z.string(), titre: z.string(), lien: z.string() }),
    freelance: z.object({ marge: z.string(), titre: z.string() }),
    projets: z.object({ marge: z.string(), titre: z.string() }),
    carnet: z.object({ marge: z.string(), titre: z.string(), chapo: z.string(), lien: z.string() }),
    roadmap: z.object({
      marge: z.string(),
      version: z.string(),
      titre: z.string(),
      texte: z.string(),
      note: z.string(),
    }),
  }),
});

const changelog = defineCollection({
  loader: file('src/content/changelog.yaml'),
  schema: z.object({
    version: z.string(),
    periode: z.string(),
    titre: z.string(),
    entoure: z.string().optional(), // morceau du titre entouré au stylo
    note: z.string().optional(),
    attenue: z.boolean().default(false),
    entrees: z.array(entree),
  }),
});

const parcours = defineCollection({
  loader: file('src/content/parcours.yaml'),
  schema: z.object({
    type: z.enum(['experience', 'formation']),
    cadre: z.enum(['entreprise', 'freelance']).optional(), // expériences seulement
    periode: z.string(),
    titre: z.string(),
    structure: z.string(),
    texte: z.string().optional(),
    texteCv: z.string().optional(), // version courte pour le CV
    cv: z.boolean().default(true), // false = sur le site seulement
    ordre: z.number().default(0), // départage deux lignes de la même année : plus petit = plus haut
    lien: lien.optional(),
    // Aperçu du site rendu (fichier de src/assets/apercus/) : la ligne devient une carte.
    apercu: z
      .object({ fichier: z.string(), alt: z.string(), adresse: z.string(), note: z.string().optional() })
      .optional(),
  }),
});

// Projets perso uniquement (le travail en entreprise et pour des clients est dans parcours).
const projets = defineCollection({
  loader: file('src/content/projets.yaml'),
  schema: z.object({
    ordre: z.number(),
    titre: z.string(),
    periode: z.string(),
    texte: z.string(), // version site
    texteCv: z.string().optional(), // version CV (plus courte) ; absent = pas au CV
    titreCv: z.string().optional(),
    periodeCv: z.string().optional(),
    noteCv: z.string().optional(),
    chiffres: z.array(z.string()).default([]),
    lien: lien.optional(),
    etude: lien.optional(), // l'étude de cas, sur ce site
    accueil: z.enum(['vedette', 'liste', 'non']).default('liste'),
    captures: z
      .array(z.object({ fichier: z.string(), alt: z.string(), video: z.string().optional() }))
      .default([]),
    annotation: z.string().optional(),
    // une main de cinq cartes, distribuée sur la page ; la dernière est mise en avant
    donne: z.object({ main: z.array(z.string()).min(1).max(7), alt: z.string(), note: z.string() }).optional(),
  }),
});

const carnet = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/carnet' }),
  schema: z.object({
    titre: z.string(),
    resume: z.string().optional(),
    date: z.coerce.date().optional(),
    brouillon: z.boolean().default(true),
    ordre: z.number().default(0),
  }),
});

const section = z.object({ marge: z.string(), titre: z.string() });

const apropos = defineCollection({
  loader: file('src/content/apropos.yaml'),
  schema: z.object({
    titre: z.string(),
    chapo: z.string(),
    moi: section.extend({ textes: z.array(z.string()), goutsTitre: z.string(), gouts: z.array(z.string()) }),
    voyages: section.extend({
      texte: z.string(),
      note: z.string().optional(),
      pays: z.array(
        z.object({
          code: z.string(), // code ISO numérique, celui de world-atlas
          nom: z.string(),
          detail: z.string().optional(),
          lon: z.number(),
          lat: z.number(),
          gauche: z.boolean().default(false), // nom à gauche du point
        }),
      ),
    }),
    setup: section.extend({
      texte: z.string(),
      alt: z.string(),
      objets: z.array(
        z.object({
          nom: z.string(),
          detail: z.string().optional(),
          x: z.number(),
          y: z.number(),
          rx: z.number(),
          ry: z.number(),
          px: z.number(),
          py: z.number(),
        }),
      ),
    }),
  }),
});

const etudes = defineCollection({
  loader: file('src/content/etudes.yaml'),
  schema: z.object({
    titre: z.string(),
    chapo: z.string(),
    resume: z.string(), // une phrase, pour la liste du carnet
    date: z.coerce.date(), // mise en ligne
    marge: z.string(),
    faits: z.array(z.object({ nom: z.string(), valeur: z.string() })),
    depart: section.extend({ textes: z.array(z.string()) }),
    histoires: z.array(
      section.extend({
        id: z.string(),
        croquis: z.enum(['pic', 'vide', 'serveur', 'livrer', 'savoir', 'suivi']),
        constat: z.string(),
        decision: z.string(),
        resultat: z.string(),
      }),
    ),
    lecon: section.extend({ texte: z.string(), liens: z.array(lien) }),
  }),
});

export const collections = { profil, accueil, changelog, parcours, projets, carnet, apropos, etudes };
