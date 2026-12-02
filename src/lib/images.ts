import type { ImageMetadata } from 'astro';

// Les captures citées dans travaux.yaml (champ « fichier ») sont cherchées ici.
const captures = import.meta.glob<{ default: ImageMetadata }>('../assets/sipa/*.{jpg,jpeg,png,webp}', {
  eager: true,
});

export function capture(fichier: string): ImageMetadata {
  const trouvee = captures[`../assets/sipa/${fichier}`];
  if (!trouvee) throw new Error(`Capture introuvable : src/assets/sipa/${fichier}`);
  return trouvee.default;
}
