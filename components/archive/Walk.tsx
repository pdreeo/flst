'use client';

import type { ReactNode } from 'react';
import { CHRONOLOGY, releaseMs, spotifyAlbumUrl } from '@/lib/releases';
import { duration, pad2, shortDate } from '@/lib/format';
import { Cover } from '@/components/ui/Picture';
import { useRelease } from '@/components/release/ReleaseProvider';
import s from './Walk.module.css';

const SIZES = [50, 34, 42, 30, 46, 36, 40, 32];

/** the walk opens on the artist's pick, then runs in release order */
const OPENER = CHRONOLOGY.find((r) => r.artistPick);
const ITEMS = OPENER ? [OPENER, ...CHRONOLOGY.filter((r) => r !== OPENER)] : CHRONOLOGY;

/** the archive as a plain vertical column: scroll down, covers alternate sides */
export function Walk({ head }: { head: ReactNode }) {
  const { open } = useRelease();

  return (
    <div className={s.walk}>
      <div className={s.headSlot}>{head}</div>
      <ol className={s.track}>
        {ITEMS.map((r, i) => {
          const size = SIZES[i % SIZES.length];
          const ms = releaseMs(r);
          const feat = r.tracks.find((t) => t.featuring)?.featuring;
          return (
            <li
              key={r.slug}
              className={s.ex}
              data-ex
              data-align={i % 2 === 0 ? 'top' : 'bottom'}
              style={{ '--size': size } as React.CSSProperties}
            >
              <div className={s.row}>
                <button
                  type="button"
                  className={s.art}
                  data-art
                  data-slug={r.slug}
                  data-ground={r.cover.whiteGround ? 'white' : undefined}
                  data-cursor="abrir"
                  aria-label={`abrir ${r.title}`}
                  onClick={(e) => open(r.slug, e.currentTarget)}
                >
                  <Cover
                    slug={r.slug}
                    alt={r.cover.alt}
                    sizes="(min-width: 1024px) 50vh, 78vw"
                    imgClassName={s.img}
                  />
                </button>
                <div className={s.label}>
                  <p className={`label num ${s.index}`}>{pad2(r.index)}</p>
                  <h3 className={`title ${s.title}`}>{r.title}</h3>
                  <p className={`label ${s.meta}`}>
                    <span>single</span>
                    <time dateTime={r.date}>{shortDate(r.date)}</time>
                    <span className="num">
                      {r.tracks.length > 1 ? `${r.tracks.length} faixas, ${duration(ms)}` : duration(ms)}
                    </span>
                    {feat && <span>com {feat}</span>}
                    {r.artistPick && <span className={s.pick}>escolha do artista no spotify</span>}
                  </p>
                  <a
                    className={s.listen}
                    href={spotifyAlbumUrl(r)}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="spotify"
                    aria-label={`ouvir ${r.title} no spotify`}
                  >
                    ouvir no spotify
                  </a>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
