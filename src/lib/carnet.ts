import { getCollection } from 'astro:content';

// Le carnet réunit les études de cas (etudes.yaml, une page à la racine : /sipa)
// et les articles publiés (src/content/carnet/*.md, sous /carnet/). Les brouillons restent cachés.
export interface EntreeCarnet {
  href: string;
  titre: string;
  resume?: string;
  date?: Date;
  genre: 'Étude de cas' | 'Article';
}

export async function entreesCarnet(): Promise<EntreeCarnet[]> {
  const etudes = (await getCollection('etudes')).map(
    (e): EntreeCarnet => ({
      href: `/${e.id}`,
      titre: e.data.titre,
      resume: e.data.resume,
      date: e.data.date,
      genre: 'Étude de cas',
    }),
  );
  const notes = (await getCollection('carnet', ({ data }) => !data.brouillon)).map(
    (n): EntreeCarnet => ({
      href: `/carnet/${n.id}`,
      titre: n.data.titre,
      resume: n.data.resume,
      date: n.data.date,
      genre: 'Article',
    }),
  );
  // Le plus récent d'abord ; une entrée sans date passe à la fin.
  return [...etudes, ...notes].sort((a, b) => (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0));
}
