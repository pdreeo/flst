'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { CHRONOLOGY, releaseMs, spotifyAlbumUrl } from '@/lib/releases';
import { duration, pad2, shortDate } from '@/lib/format';
import { daysBetween, gapForDays, RANGE, timeToRatio, toTime } from '@/lib/timeline';
import { gsap, prefersReducedMotion, ScrollTrigger } from '@/lib/gsap';
import { Cover } from '@/components/ui/Picture';
import { useRelease } from '@/components/release/ReleaseProvider';
import { useMotion } from '@/components/motion/MotionProvider';
import s from './Walk.module.css';

const SIZES = [50, 34, 42, 30, 46, 36, 40, 32];

/** the walk opens on the artist's pick, then runs in release order */
const OPENER = CHRONOLOGY.find((r) => r.artistPick);
const ITEMS = OPENER ? [OPENER, ...CHRONOLOGY.filter((r) => r !== OPENER)] : CHRONOLOGY;
const TICK_INDEX = new Map(CHRONOLOGY.map((r, i) => [r.slug, i]));
const MONTH_SHORT = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

export function Walk({ head }: { head: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLOListElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const dateRef = useRef<HTMLSpanElement>(null);
  // null until mounted: CSS media queries pick the layout until script confirms it
  const [layout, setLayout] = useState<'track' | 'stack' | null>(null);
  const { open } = useRelease();
  const { stage, scrollTo } = useMotion();

  // decide the layout: horizontal walk on wide screens with motion allowed
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px) and (min-height: 600px)');
    const decide = () => setLayout(mq.matches && !prefersReducedMotion() ? 'track' : 'stack');
    decide();
    mq.addEventListener('change', decide);
    return () => mq.removeEventListener('change', decide);
  }, []);

  useEffect(() => {
    if (layout !== 'track' || stage === 'boot') return;
    const root = rootRef.current!;
    const track = trackRef.current!;
    const exhibits = gsap.utils.toArray<HTMLElement>('[data-ex]', track);
    const ticks = gsap.utils.toArray<HTMLElement>('[data-tick]', root);
    let centers: number[] = [];
    let active = -1;
    // the opener sits before the timeline; the playhead only follows the releases in order
    const first = OPENER ? 1 : 0;
    const timed = ITEMS.slice(first);

    const measure = () => {
      centers = exhibits.map((ex) => {
        const art = ex.querySelector<HTMLElement>('[data-art]')!;
        return ex.offsetLeft + art.offsetLeft + art.offsetWidth / 2;
      });
    };

    measure();
    const ctx = gsap.context(() => {
      const distance = () => track.scrollWidth - window.innerWidth;
      const walk = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: true,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onRefresh: measure,
          onUpdate: (self) => {
            if (centers.length !== exhibits.length) measure();
            if (!centers.length) return;
            const center = self.progress * distance() + window.innerWidth / 2;
            // time under the centre of the screen, interpolated between neighbouring releases
            const tc = centers.slice(first);
            let i = tc.findIndex((c) => c > center);
            if (i === -1) i = tc.length;
            const a = Math.max(0, i - 1);
            const b = Math.min(tc.length - 1, i);
            const span = tc[b] - tc[a] || 1;
            const k = a === b ? 0 : gsap.utils.clamp(0, 1, (center - tc[a]) / span);
            const t = toTime(timed[a].date) + (toTime(timed[b].date) - toTime(timed[a].date)) * k;
            gsap.set(headRef.current, { left: `${timeToRatio(t) * 100}%` });
            const nearest = TICK_INDEX.get(timed[k < 0.5 ? a : b].slug)!;
            if (nearest !== active) {
              ticks[active]?.removeAttribute('data-on');
              ticks[nearest]?.setAttribute('data-on', '');
              active = nearest;
              if (dateRef.current) dateRef.current.textContent = shortDate(CHRONOLOGY[nearest].date);
            }
          },
        },
      });

      // depth: covers drift against their labels as they cross the screen
      exhibits.forEach((ex, i) => {
        const art = ex.querySelector<HTMLElement>('[data-art]')!;
        const amount = 3 + (i % 3) * 1.5;
        gsap.fromTo(
          art,
          { xPercent: amount * 2 },
          {
            xPercent: -amount * 2,
            ease: 'none',
            scrollTrigger: {
              trigger: ex,
              containerAnimation: walk,
              start: 'left right',
              end: 'right left',
              scrub: true,
            },
          },
        );
      });
    }, root);

    // keyboard: bring a focused exhibit into view
    const onFocus = (e: FocusEvent) => {
      const ex = (e.target as HTMLElement).closest<HTMLElement>('[data-ex]');
      const st = ScrollTrigger.getAll().find((t) => t.pin === root);
      if (!ex || !st) return;
      const i = exhibits.indexOf(ex);
      const dist = track.scrollWidth - window.innerWidth;
      const target = gsap.utils.clamp(0, dist, (centers[i] ?? 0) - window.innerWidth / 2);
      // after the browser's own scroll-into-view has run
      requestAnimationFrame(() => scrollTo(st.start + target, { immediate: true }));
    };
    track.addEventListener('focusin', onFocus);

    requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      track.removeEventListener('focusin', onFocus);
      ctx.revert();
    };
  }, [layout, stage, scrollTo]);

  return (
    // the outer div belongs to React; ScrollTrigger's pin-spacer lives inside it
    <div>
    <div ref={rootRef} className={s.walk} data-layout={layout ?? undefined}>
      <div className={s.headSlot}>{head}</div>
      <ol ref={trackRef} className={s.track}>
        {ITEMS.map((r, i) => {
          const size = SIZES[i % SIZES.length];
          const ms = releaseMs(r);
          const feat = r.tracks.find((t) => t.featuring)?.featuring;
          const prev = ITEMS[i - 1];
          const days = prev && prev !== OPENER ? daysBetween(prev.date, r.date) : 0;
          const gap = i === 0 ? 0 : prev === OPENER ? 14 : gapForDays(days);
          const longGap = days >= 180;
          return (
            <li
              key={r.slug}
              className={s.ex}
              data-ex
              data-align={i % 2 === 0 ? 'top' : 'bottom'}
              style={{ '--size': size, '--gap': gap } as React.CSSProperties}
            >
              {longGap && (
                <p className={s.silence} aria-hidden="true">
                  {days} dias depois
                </p>
              )}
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

      <div className={s.ruler} aria-hidden="true">
        <div className={s.rail}>
          {RANGE.months.map((m) => (
            <span
              key={m.t}
              className={s.month}
              data-year={m.m === 0 || m.t === RANGE.months[0].t ? '' : undefined}
              style={{ left: `${timeToRatio(m.t) * 100}%` }}
            >
              {m.m === 0 || m.t === RANGE.months[0].t ? `${MONTH_SHORT[m.m]} ${m.y}` : MONTH_SHORT[m.m]}
            </span>
          ))}
          {CHRONOLOGY.map((r) => (
            <span key={r.slug} className={s.tick} data-tick style={{ left: `${timeToRatio(toTime(r.date)) * 100}%` }} />
          ))}
          <div ref={headRef} className={s.head}>
            <span ref={dateRef} className="num">
              {shortDate(CHRONOLOGY[0].date)}
            </span>
          </div>
        </div>
      </div>
    </div>
    </div>
  );
}
