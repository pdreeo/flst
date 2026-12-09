/**
 * FLST discography — every value below was read from the official Spotify artist profile
 * (open.spotify.com/artist/4BBrpOH285y2khiylMqGY1) and cross-checked against Deezer and Apple Music
 * on 2026-12-09. Nothing here is estimated.
 *
 * To add a release: drop the original 2000px cover in assets-src/covers/<slug>.jpg,
 * run `node scripts/build-assets.mjs`, and add an entry at the top of the list.
 */

export type Track = {
  title: string;
  /** milliseconds, as reported by Spotify */
  ms: number;
  explicit: boolean;
  featuring?: string;
  spotifyTrackId: string;
};

export type Release = {
  slug: string;
  title: string;
  type: 'single';
  /** ISO date */
  date: string;
  spotifyId: string;
  tracks: Track[];
  cover: {
    alt: string;
    /** the artwork sits on a pure #ffffff ground and can float on the page as a loose object */
    whiteGround: boolean;
  };
  /** Spotify "artist's pick" at time of research */
  artistPick?: boolean;
  /** kept out of the walk, the stats and the panel's prev/next; only listed, quietly, at the end of the index */
  hidden?: boolean;
};

export const ARTIST = {
  name: 'FLST',
  company: 'Flosther',
  bio: 'FLST é o projeto musical de Flosther.',
  spotify: 'https://open.spotify.com/artist/4BBrpOH285y2khiylMqGY1',
  spotifyId: '4BBrpOH285y2khiylMqGY1',
  appleMusic: 'https://music.apple.com/br/artist/flst/1829720724',
  deezer: 'https://www.deezer.com/artist/336112571',
  instagram: 'https://www.instagram.com/pdreeo/',
  instagramHandle: '@pdreeo',
  /** genre as catalogued by Apple Music */
  catalogGenre: 'hip-hop/rap',
} as const;

// newest first — every release on Spotify, hidden ones included
export const ALL_RELEASES: Release[] = [
  {
    slug: 'mood',
    title: 'mood.',
    type: 'single',
    date: '2026-12-08',
    spotifyId: '4onIBeQeiOPt6CcCuOo0jH',
    tracks: [{ title: 'mood.', ms: 76363, explicit: true, spotifyTrackId: '7AeIYUG8cWorkQLoNViyyK' }],
    cover: { alt: 'fone de ouvido branco com o fio embolado', whiteGround: true },
  },
  {
    slug: 'agosto',
    title: 'agosto.',
    type: 'single',
    date: '2026-12-02',
    spotifyId: '3sZvW5q0Ejv5VNdiQnA2Lz',
    tracks: [{ title: 'agosto.', ms: 124148, explicit: true, spotifyTrackId: '1VTu3gLeqaWT9ZNZp86yp2' }],
    cover: { alt: 'desenho de boneco de palito, de óculos, segurando dinheiro', whiteGround: true },
  },
  {
    slug: 'rcks',
    title: 'rcks,',
    type: 'single',
    date: '2026-11-28',
    spotifyId: '68mTPyayo7KXzafoTfOTAT',
    tracks: [{ title: 'rcks,', ms: 169508, explicit: true, spotifyTrackId: '6ZeVtUrI1kJQG5a0afsfez' }],
    cover: { alt: 'gato em preto e branco de alto contraste levantando a pata', whiteGround: false },
  },
  {
    slug: 'own',
    title: 'own',
    type: 'single',
    date: '2026-11-22',
    spotifyId: '7xmjEGqN20n5Y9B7335Phw',
    tracks: [{ title: 'own', ms: 139978, explicit: true, spotifyTrackId: '6QpL2tADpYuEubvnCJikko' }],
    cover: { alt: 'retrato em preto e branco, borrado, com a língua de fora', whiteGround: false },
  },
  {
    slug: 'flashes-no-quarto',
    title: 'flashes no quarto.',
    type: 'single',
    date: '2026-10-30',
    spotifyId: '1jBT4Zj7rXxCgr8qb4naJn',
    tracks: [{ title: 'flashes no quarto.', ms: 118510, explicit: true, spotifyTrackId: '3analmn2G6yX29w3umKO1l' }],
    cover: { alt: 'cachorro terrier no chão de madeira com a palavra flst em glitter roxo', whiteGround: false },
  },
  {
    slug: 'grammy',
    title: 'grammy.',
    type: 'single',
    date: '2026-10-18',
    spotifyId: '2D9xHloQWK79q2nkGmfQvV',
    tracks: [{ title: 'grammy.', ms: 123191, explicit: true, spotifyTrackId: '3YbjgPbVHbyE4h6QtS09L9' }],
    cover: {
      alt: 'mulher de vestido verde segurando um grammy, o rosto coberto por uma estrela, e um filhote rolando',
      whiteGround: true,
    },
  },
  {
    slug: 'de-novo',
    title: 'de novo.',
    type: 'single',
    date: '2026-10-04',
    spotifyId: '7zkKN2CEorhJGWBefbv8Gx',
    tracks: [{ title: 'de novo.', ms: 107716, explicit: true, spotifyTrackId: '13MZddfltGfn2FoI5HJJEn' }],
    cover: { alt: 'pica-pau saindo do buraco de um tronco', whiteGround: false },
  },
  {
    slug: 'saudade',
    title: 'saudade.',
    type: 'single',
    date: '2026-09-28',
    spotifyId: '5N4mdJyUy3gyo1gEOsv7Cr',
    tracks: [{ title: 'saudade.', ms: 115394, explicit: true, spotifyTrackId: '4p59DLMaPnXazZuhcOGjlv' }],
    cover: { alt: 'tela de bloqueio de um iphone antigo marcando 4:55, com slide to unlock', whiteGround: false },
  },
  {
    slug: 'enfants-riches-deprimes',
    title: 'enfants riches déprimés.',
    type: 'single',
    date: '2026-09-27',
    spotifyId: '1f44dDdtpzrz2vBxEs2yET',
    tracks: [
      { title: 'enfants riches déprimés.', ms: 96531, explicit: true, spotifyTrackId: '2VKlQC1oCP0oPZz5f2tYQH' },
    ],
    cover: { alt: 'estêncil de uma criança sentada lendo jornal', whiteGround: true },
  },
  {
    slug: 'foton',
    title: 'fóton.',
    type: 'single',
    date: '2026-08-23',
    spotifyId: '2DQCniv9HzY0G4CN3SJa8o',
    tracks: [
      { title: 'fóton.', ms: 149851, explicit: true, featuring: 'Lil Zé', spotifyTrackId: '1n8SZyZsxD24MsOB1GiC2K' },
    ],
    cover: { alt: 'filhote de gato siamês dando o bote', whiteGround: true },
    artistPick: true,
  },
  {
    slug: 'janela',
    title: 'janela.',
    type: 'single',
    date: '2026-08-17',
    spotifyId: '0cuOqBgVTjJts33eXpPEU8',
    tracks: [{ title: 'janela.', ms: 96269, explicit: true, spotifyTrackId: '6buFXSjkbYENYy2dP3fttZ' }],
    cover: { alt: 'retrato desfocado, estourado por uma luz rosada', whiteGround: false },
  },
  {
    slug: 'alta',
    title: 'alta.',
    type: 'single',
    date: '2026-06-26',
    spotifyId: '5OMkvB7ApTofgynz0S8NEP',
    tracks: [{ title: 'alta.', ms: 140652, explicit: true, spotifyTrackId: '2y10PO3CsHi03oqSWhluk7' }],
    cover: { alt: 'ícone de documento de texto do mac os x', whiteGround: true },
  },
  {
    slug: 'evento-raro',
    title: 'evento raro.',
    type: 'single',
    date: '2026-04-29',
    spotifyId: '7KiVjsFyhAULfPtw7VYyT6',
    tracks: [{ title: 'evento raro.', ms: 155714, explicit: true, spotifyTrackId: '5cY6bxx0AZ6Dqh0u6XWb9A' }],
    cover: { alt: 'gatinho laranja diante de um espelho que reflete um leão', whiteGround: true },
  },
  {
    slug: 'based',
    title: 'based.',
    type: 'single',
    date: '2026-04-18',
    spotifyId: '6n07hgeX8Oa08dCA4oK7HJ',
    tracks: [{ title: 'based.', ms: 154296, explicit: false, spotifyTrackId: '0QE6MtjhdsDbPjJDqvg7sk' }],
    cover: { alt: 'estátua de anjo de pedra', whiteGround: true },
  },
  {
    slug: 'jogados-no-quarto',
    title: 'jogados no quarto.',
    type: 'single',
    date: '2026-03-12',
    spotifyId: '5rW7ksKPaElpjIBFdsaQNm',
    tracks: [{ title: 'jogados no quarto.', ms: 112375, explicit: true, spotifyTrackId: '0yIHaGo9L0YLH9SY7m907c' }],
    cover: { alt: 'chave cromada derretendo', whiteGround: true },
  },
  {
    slug: 'so-sei-fazer-pluh',
    title: 'so sei fazer pluh.',
    type: 'single',
    date: '2026-03-06',
    spotifyId: '5oL9x0KlEfGENzz2PAHQJc',
    tracks: [
      {
        title: 'so sei fazer pluh.',
        ms: 155912,
        explicit: true,
        featuring: 'Castr1n999',
        spotifyTrackId: '4WPym0gQhFLHnli2SpC8Kl',
      },
    ],
    cover: { alt: 'líquido roxo caindo de um conector de áudio dentro de um copo de isopor', whiteGround: false },
  },
  {
    slug: 'flst-061',
    title: 'FLST - 061',
    type: 'single',
    date: '2025-02-23',
    spotifyId: '0wMOg8MsyfXQw0B8qliBQM',
    tracks: [
      { title: 'Pensando em Você', ms: 155793, explicit: true, spotifyTrackId: '6PpJI33OWWtNq3ENVkZraW' },
      { title: 'Ela Disse', ms: 102861, explicit: true, spotifyTrackId: '7hb8WQ309LSIi5dgcqgx0M' },
    ],
    cover: {
      alt: 'pessoa sentada numa estrada à noite ao lado de um gato, sob o nome FLST em neon rosa',
      whiteGround: false,
    },
    hidden: true,
  },
];

/** what the site shows */
export const RELEASES = ALL_RELEASES.filter((r) => !r.hidden);
export const HIDDEN_RELEASES = ALL_RELEASES.filter((r) => r.hidden);

/** oldest first, with its 1-based position in the chronology */
export const CHRONOLOGY = [...RELEASES].reverse().map((r, i) => ({ ...r, index: i + 1 }));

export const LATEST = RELEASES[0];

export function bySlug(slug: string) {
  return ALL_RELEASES.find((r) => r.slug === slug);
}

export function indexOf(slug: string) {
  return CHRONOLOGY.findIndex((r) => r.slug === slug) + 1;
}

export const STATS = (() => {
  const tracks = RELEASES.flatMap((r) => r.tracks);
  const totalMs = tracks.reduce((s, t) => s + t.ms, 0);
  const sorted = [...tracks].sort((a, b) => a.ms - b.ms);
  const first = CHRONOLOGY[0];
  return {
    releases: RELEASES.length,
    tracks: tracks.length,
    totalMs,
    shortest: sorted[0],
    longest: sorted[sorted.length - 1],
    debut: first,
    releasesIn2026: RELEASES.filter((r) => r.date.startsWith('2026')).length,
    featurings: RELEASES.flatMap((r) =>
      r.tracks.filter((t) => t.featuring).map((t) => ({ artist: t.featuring!, release: r })),
    ),
  };
})();

export function spotifyAlbumUrl(r: Release) {
  return `https://open.spotify.com/album/${r.spotifyId}`;
}

export function spotifyEmbedUrl(r: Release) {
  return `https://open.spotify.com/embed/album/${r.spotifyId}?utm_source=generator&theme=0`;
}

export function releaseMs(r: Release) {
  return r.tracks.reduce((s, t) => s + t.ms, 0);
}
