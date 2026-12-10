'use client';

import { useEffect, useState } from 'react';
import { ARTIST } from '@/lib/releases';
import { pad2 } from '@/lib/format';
import { SlideToListen } from './SlideToListen';
import s from './Listen.module.css';

const PLATFORMS = [
  { label: 'spotify', href: ARTIST.spotify },
  { label: 'apple music', href: ARTIST.appleMusic },
  { label: 'deezer', href: ARTIST.deezer },
  { label: 'instagram', href: ARTIST.instagram, note: ARTIST.instagramHandle },
];

function useNow() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    let t = 0;
    const tick = () => {
      setNow(new Date());
      t = window.setTimeout(tick, 60_000 - (Date.now() % 60_000));
    };
    t = window.setTimeout(tick, 60_000 - (Date.now() % 60_000));
    return () => window.clearTimeout(t);
  }, []);
  return now;
}

/** a lock screen, as on the cover of saudade. — showing the visitor's own time */
export function Listen() {
  const now = useNow();
  const time = now
    ? now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', hour12: false })
    : '00:00';
  const date = now
    ? now.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })
    : '';

  return (
    <section id="ouvir" className={s.listen} aria-labelledby="ouvir-title">
      <div className={s.side}>
        <h2 id="ouvir-title" className={`title worn ${s.h2}`}>
          ouvir.
        </h2>
        <ul className={s.platforms} aria-label="FLST nas plataformas">
          {PLATFORMS.map((p, i) => (
            <li key={p.label}>
              <a href={p.href} target="_blank" rel="noopener noreferrer" className={s.platform} data-cursor={p.note ?? 'abrir'}>
                <span className={`num ${s.pIndex}`}>({pad2(i + 1)})</span>
                <span className={`worn ${s.pName}`}>{p.label}</span>
                {p.note && <span className={s.pNote}>{p.note}</span>}
              </a>
            </li>
          ))}
        </ul>
      </div>

      {/* a lock screen, as on the cover of saudade. — an object on the page, showing the visitor's own time */}
      <div className={`grain ${s.lock}`}>
        <p className={s.clock} aria-hidden="true">
          <span className={`num ${s.time}`} data-ready={now ? '' : undefined}>
            {time}
          </span>
          <span className={s.date}>{date || '\u00a0'}</span>
        </p>

        <div className={s.widget}>
          <iframe
            title="player do spotify: FLST"
            src={`https://open.spotify.com/embed/artist/${ARTIST.spotifyId}?utm_source=generator&theme=0`}
            width="100%"
            height="352"
            loading="lazy"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          />
        </div>

        <SlideToListen href={ARTIST.spotify} label="deslize para ouvir no spotify" />
      </div>
    </section>
  );
}
