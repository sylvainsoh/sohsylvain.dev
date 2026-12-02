// Source unique du contenu : le site ET le CV lisent ces collections.
// Pour mettre à jour le site, on édite les fichiers de src/content/, jamais les composants.
import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

const lien = z.object({ texte: z.string(), href: z.string() });

// Type d'entrée façon changelog
const typeEntree = z.enum(['ajoute', 'ameliore', 'corrige', 'retire', 'prevu']);

const entree = z.object({
  type: typeEntree,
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
    travaux: z.object({ marge: z.string(), titre: z.string() }),
    carnet: z.object({ marge: z.string(), titre: z.string(), video: z.string() }),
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
    periode: z.string(),
    titre: z.string(),
    structure: z.string(),
    texte: z.string().optional(),
  }),
});

const travaux = defineCollection({
  loader: file('src/content/travaux.yaml'),
  schema: z.object({
    ordre: z.number(),
    titre: z.string(),
    periode: z.string(),
    cadre: z.string().optional(),
    texte: z.string(), // version site
    texteCv: z.string().optional(), // version CV (plus courte) ; absent = pas au CV
    titreCv: z.string().optional(),
    periodeCv: z.string().optional(),
    noteCv: z.string().optional(),
    chiffres: z.array(z.string()).default([]),
    lien: lien.optional(),
    accueil: z.enum(['vedette', 'liste', 'non']).default('liste'),
    captures: z
      .array(z.object({ fichier: z.string(), alt: z.string() }))
      .default([]),
    annotation: z.string().optional(),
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

export const collections = { profil, accueil, changelog, parcours, travaux, carnet };
