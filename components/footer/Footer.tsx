'use client';

import { ARTIST, LATEST } from '@/lib/releases';
import { useMotion } from '@/components/motion/MotionProvider';
import s from './Footer.module.css';

export function Footer() {
  const { scrollTo } = useMotion();
  const year = LATEST.date.slice(0, 4);
  return (
    <footer className={`is-night ${s.footer}`}>
      <p className={`wordmark ${s.mark}`} aria-hidden="true">
        FLST
      </p>

      <div className={s.row}>
        <p className={s.sign}>
          <span className={s.signLabel}>direção e gestão</span>
          <span className={s.company}>{ARTIST.company}</span>
        </p>

        <ul className={s.links}>
          <li>
            <a href={ARTIST.spotify} target="_blank" rel="noopener noreferrer">
              spotify
            </a>
          </li>
          <li>
            <a href={ARTIST.appleMusic} target="_blank" rel="noopener noreferrer">
              apple music
            </a>
          </li>
          <li>
            <a href={ARTIST.deezer} target="_blank" rel="noopener noreferrer">
              deezer
            </a>
          </li>
          <li>
            <a href={ARTIST.instagram} target="_blank" rel="noopener noreferrer">
              instagram
            </a>
          </li>
        </ul>

        <p className={s.legal}>
          <span className="num">© {year} FLST</span>
          <a
            href="#inicio"
            className={s.top}
            onClick={(e) => {
              e.preventDefault();
              scrollTo(0);
            }}
          >
            voltar ao início
          </a>
        </p>
      </div>
    </footer>
  );
}
