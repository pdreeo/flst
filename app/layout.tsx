import type { Metadata, Viewport } from 'next';
import { Mona_Sans } from 'next/font/google';
import { ARTIST, LATEST, RELEASES, CHRONOLOGY, spotifyAlbumUrl } from '@/lib/releases';
import { SITE_URL, asset } from '@/lib/site';
import './globals.css';

const mona = Mona_Sans({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-mona',
  display: 'swap',
});

const description = `${ARTIST.bio} ${RELEASES.length} lançamentos desde ${CHRONOLOGY[0].date.slice(0, 4)}. novo single: ${LATEST.title}`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'FLST',
    template: '%s — FLST',
  },
  description,
  applicationName: 'FLST',
  authors: [{ name: ARTIST.company }],
  creator: ARTIST.company,
  publisher: ARTIST.company,
  keywords: ['FLST', 'Flosther', ...RELEASES.slice(0, 8).map((r) => r.title)],
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: {
    type: 'profile',
    locale: 'pt_BR',
    url: `${SITE_URL}/`,
    siteName: 'FLST',
    title: 'FLST',
    description,
    images: [{ url: `${SITE_URL}/og.png`, width: 1200, height: 630, alt: 'FLST, com objetos das capas sobre fundo branco' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FLST',
    description,
    images: [`${SITE_URL}/og.png`],
  },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: '#ffffff',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

/** runs before first paint: decides whether the opening plays (once per session; not on a deep link or with ?motion=reduced) */
const bootScript = `(function(){var d=document.documentElement;d.classList.add('js');try{var q=location.search;if(/[?&]motion=reduced/.test(q))d.dataset.motion='reduced';if(/[?&]intro=1/.test(q))sessionStorage.removeItem('flst:intro');if(d.dataset.motion!=='reduced'&&!location.hash&&!sessionStorage.getItem('flst:intro')){d.classList.add('intro')}}catch(e){}})();`;

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'MusicGroup',
  name: ARTIST.name,
  url: SITE_URL,
  description: ARTIST.bio,
  genre: ARTIST.catalogGenre,
  sameAs: [ARTIST.spotify, ARTIST.appleMusic, ARTIST.deezer, ARTIST.instagram],
  album: RELEASES.map((r) => ({
    '@type': 'MusicAlbum',
    name: r.title,
    datePublished: r.date,
    albumReleaseType: 'https://schema.org/SingleRelease',
    url: spotifyAlbumUrl(r),
    numTracks: r.tracks.length,
    byArtist: { '@type': 'MusicGroup', name: ARTIST.name },
  })),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="pt-BR"
      className={mona.variable}
      suppressHydrationWarning
      style={
        {
          '--tex-ink': `url(${asset('/media/texture/ink-mask.png')})`,
          '--tex-grain': `url(${asset('/media/texture/grain.png')})`,
        } as React.CSSProperties
      }
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
