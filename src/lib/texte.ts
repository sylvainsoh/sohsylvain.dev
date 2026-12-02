// Petits outils de mise en forme du contenu.

const NNBSP = ' '; // espace fine insécable

const echapper = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Typographie française : apostrophe courbe, espaces fines avant ; : ! ? », après «, et dans les nombres. */
export function typo(s: string): string {
  return s
    .replace(/'/g, '’')
    .replace(/\s*([;:!?»])/g, (m, p: string, i: number, all: string) => {
      // pas d'espace avant ":" dans une heure ou une URL
      if (p === ':' && /\S/.test(all[i - 1] ?? '') && !/\s/.test(m[0])) return m;
      return NNBSP + p;
    })
    .replace(/«\s*/g, '«' + NNBSP)
    .replace(/(\d) (\d{3})\b/g, `$1${NNBSP}$2`);
}

/** Texte de contenu → HTML sûr : typographie + liens écrits [texte](url). */
export function enLigne(s: string): string {
  const morceaux: string[] = [];
  const re = /\[([^\]]+)\]\(([^)\s]+)\)/g;
  let dernier = 0;
  for (const m of s.matchAll(re)) {
    morceaux.push(echapper(typo(s.slice(dernier, m.index))));
    const href = m[2];
    const externe = /^https?:/.test(href);
    morceaux.push(
      `<a href="${echapper(href)}"${externe ? ' rel="noopener"' : ''}>${echapper(typo(m[1]))}</a>`,
    );
    dernier = (m.index ?? 0) + m[0].length;
  }
  morceaux.push(echapper(typo(s.slice(dernier))));
  return morceaux.join('');
}

const fmtCourt = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
const fmtLong = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
const fmtMois = new Intl.DateTimeFormat('fr-FR', { month: 'short', year: 'numeric' });

export const dateCourte = (d: Date) => fmtCourt.format(d); // 2 déc. 2026
export const dateLongue = (d: Date) => fmtLong.format(d); // 2 décembre 2026
export const moisAnnee = (d: Date) => fmtMois.format(d); // déc. 2026

const ordinal = (n: number) => (n === 1 ? '1re' : `${n}e`);

/** « 9.2 » → « 9e année de métier, 2e mise à jour de l'année » */
export function expliquerVersion(version: string): string {
  const [majeure, mineure = '0'] = version.split('.');
  const maj = `${ordinal(Number(majeure))} année de métier`;
  const min = Number(mineure);
  return typo(min > 0 ? `${maj}, ${ordinal(min)} mise à jour de l'année` : maj);
}

export const libelles: Record<string, string> = {
  ajoute: 'Ajouté',
  ameliore: 'Amélioré',
  corrige: 'Corrigé',
  retire: 'Retiré',
  prevu: 'Prévu',
};

/** Étiquette du cadre d'une ligne : en entreprise, pour un client, pour moi… */
export const cadres: Record<string, string> = {
  entreprise: 'entreprise',
  freelance: 'freelance',
  perso: 'perso',
  formation: 'formation',
  benevolat: 'bénévolat',
};

export const estExterne = (href: string) => /^https?:/.test(href);

/** Les collections ne gardent pas l'ordre des fichiers : on trie nous-mêmes. */
export const numeroVersion = (id: string) => Math.max(...(id.match(/\d+/g) ?? ['0']).map(Number));
export const anneeDebut = (periode: string) => Number(periode.match(/\d{4}/)?.[0] ?? 0);
