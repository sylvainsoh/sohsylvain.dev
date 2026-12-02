import type { ImageMetadata } from 'astro';

// Les captures citées dans projets.yaml (champ « fichier ») sont cherchées ici.
const captures = import.meta.glob<{ default: ImageMetadata }>('../assets/sipa/*.{jpg,jpeg,png,webp}', {
  eager: true,
});

export function capture(fichier: string): ImageMetadata {
  const trouvee = captures[`../assets/sipa/${fichier}`];
  if (!trouvee) throw new Error(`Capture introuvable : src/assets/sipa/${fichier}`);
  return trouvee.default;
}

// Aperçus des sites faits pour des clients (champ « apercu » de parcours.yaml).
const apercus = import.meta.glob<{ default: ImageMetadata }>('../assets/apercus/*.{jpg,jpeg,png,webp}', {
  eager: true,
});

export function apercu(fichier: string): ImageMetadata {
  const trouve = apercus[`../assets/apercus/${fichier}`];
  if (!trouve) throw new Error(`Aperçu introuvable : src/assets/apercus/${fichier}`);
  return trouve.default;
}
