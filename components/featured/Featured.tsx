'use client';

import { useEffect, useRef } from 'react';
import { LATEST, releaseMs, spotifyAlbumUrl, spotifyEmbedUrl } from '@/lib/releases';
import { duration, longDate } from '@/lib/format';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { Cover } from '@/components/ui/Picture';
import { useMotion } from '@/components/motion/MotionProvider';
import { useRelease } from '@/components/release/ReleaseProvider';
import s from './Featured.module.css';

/** where the Lightning plug ends on the mood. cover, as a fraction of the artwork */
const PLUG_TIP = { x: 0.8425, y: 0.548 };
const PLUG_DIR = { x: 0.39, y: 0.92 };

export function Featured() {
  const rootRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const artRef = useRef<HTMLButtonElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const cableRef = useRef<SVGPathElement>(null);
  const shadeRef = useRef<SVGPathElement>(null);
  const plugRef = useRef<SVGGElement>(null);
  const { stage } = useMotion();
  const { open } = useRelease();
  const r = LATEST;
  const isMood = r.slug === 'mood';

  useEffect(() => {
    if (stage === 'boot') return;
    const root = rootRef.current!;
    const frame = frameRef.current!;
    const night = document.getElementById('night-ground');
    const reduce = prefersReducedMotion();
    const mm = gsap.matchMedia();

    // draw the cable from the plug on the cover to the player
    const layoutCable = () => {
      const svg = svgRef.current;
      const art = artRef.current;
      const player = playerRef.current;
      if (!svg || !art || !player || !cableRef.current) return 0;
      const f = frame.getBoundingClientRect();
      const a = art.getBoundingClientRect();
      const p = player.getBoundingClientRect();
      svg.setAttribute('viewBox', `0 0 ${f.width} ${f.height}`);
      const x0 = a.left - f.left + a.width * PLUG_TIP.x;
      const y0 = a.top - f.top + a.height * PLUG_TIP.y;
      const wide = p.left > a.right;
      const x3 = wide ? p.left - f.left - 26 : p.left - f.left + p.width * 0.5;
      const y3 = wide ? p.top - f.top + p.height * 0.5 : p.top - f.top - 26;
      const reach = Math.max(120, Math.hypot(x3 - x0, y3 - y0) * 0.45);
      const c1x = x0 + PLUG_DIR.x * reach;
      const c1y = y0 + PLUG_DIR.y * reach;
      const c2x = wide ? x3 - reach * 0.9 : x3;
      const c2y = wide ? y3 : y3 - reach * 0.9;
      const d = `M ${x0} ${y0} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${x3} ${y3}`;
      cableRef.current.setAttribute('d', d);
      shadeRef.current?.setAttribute('d', d);
      plugRef.current?.setAttribute('transform', `translate(${x3} ${y3}) rotate(${wide ? 0 : 90})`);
      const len = cableRef.current.getTotalLength();
      for (const el of [cableRef.current, shadeRef.current]) {
        if (!el) continue;
        el.style.strokeDasharray = `${len}`;
      }
      return len;
    };

    const ctx = gsap.context(() => {
      mm.add(
        {
          wide: '(min-width: 900px) and (min-height: 620px)',
          narrow: '(max-width: 899px), (max-height: 619px)',
        },
        (c) => {
          const wide = c.conditions?.wide;
          let len = layoutCable();
          const tl = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: root,
              start: wide ? 'top top' : 'top 70%',
              end: wide ? '+=130%' : 'bottom 60%',
              pin: wide ? frame : false,
              scrub: reduce ? false : true,
              toggleActions: reduce ? 'play none none reverse' : undefined,
              invalidateOnRefresh: true,
              onRefresh: () => {
                len = layoutCable();
              },
              onUpdate: (self) => {
                document.documentElement.classList.toggle('is-night', self.progress > 0.3);
              },
              onLeaveBack: () => document.documentElement.classList.remove('is-night'),
            },
          });
          // lights out
          tl.fromTo(night, { opacity: 0 }, { opacity: 1, duration: 0.35 }, 0);
          tl.fromTo(root, { color: '#000000', '--fg-2': '#6b6b6b' }, { color: '#ffffff', '--fg-2': '#a8a0b2', duration: 0.35 }, 0);
          tl.fromTo(`.${s.glow}`, { opacity: 0 }, { opacity: 1, duration: 0.35 }, 0.05);
          // the cable runs to the player
          tl.fromTo(
            [cableRef.current, shadeRef.current],
            { strokeDashoffset: () => len },
            { strokeDashoffset: 0, duration: 0.45, ease: 'power1.inOut' },
            reduce ? 0 : 0.3,
          );
          tl.fromTo(plugRef.current, { opacity: 0 }, { opacity: 1, duration: 0.04 }, reduce ? 0.3 : 0.72);
          tl.fromTo(
            `.${s.plugBody}`,
            { x: -14 },
            { x: 0, duration: 0.1, ease: 'power2.out' },
            reduce ? 0.3 : 0.76,
          );
          tl.fromTo(playerRef.current, { '--lit': 0 }, { '--lit': 1, duration: 0.08 }, reduce ? 0.32 : 0.82);
          tl.to({}, { duration: 0.1 });
        },
      );
    }, root);

    const ro = new ResizeObserver(() => layoutCable());
    ro.observe(frame);
    return () => {
      ro.disconnect();
      mm.revert();
      ctx.revert();
      document.documentElement.classList.remove('is-night');
    };
  }, [stage]);

  return (
    <section ref={rootRef} id="destaque" className={s.featured} aria-labelledby="destaque-title">
      <div ref={frameRef} className={s.frame}>
        <p className={`label ${s.kicker}`}>último lançamento</p>

        <div className={s.artWrap}>
          <div className={s.glow} aria-hidden="true" />
          <button
            ref={artRef}
            type="button"
            className={s.art}
            data-slug={r.slug}
            data-cursor="abrir"
            aria-label={`abrir ${r.title}`}
            onClick={(e) => open(r.slug, e.currentTarget)}
          >
            <Cover
              slug={r.slug}
              alt={`capa de ${r.title}: ${r.cover.alt}`}
              sizes="(min-width: 900px) 40vw, 86vw"
              imgClassName={s.img}
            />
          </button>
        </div>

        <h2 id="destaque-title" className={s.title}>
          {r.title}
        </h2>

        <div className={s.side}>
          <dl className={s.meta}>
            <div>
              <dt className="label">single</dt>
              <dd>
                <time dateTime={r.date}>{longDate(r.date)}</time>
              </dd>
            </div>
            <div>
              <dt className="label">duração</dt>
              <dd className="num">{duration(releaseMs(r))}</dd>
            </div>
          </dl>
          <div ref={playerRef} className={s.player}>
            <iframe
              title={`player do spotify: ${r.title}`}
              src={spotifyEmbedUrl(r)}
              width="100%"
              height="152"
              loading="lazy"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            />
          </div>
          <a className={s.link} href={spotifyAlbumUrl(r)} target="_blank" rel="noopener noreferrer" data-cursor="spotify">
            abrir {r.title} no spotify
          </a>
        </div>

        {isMood && (
          <svg ref={svgRef} className={s.cable} aria-hidden="true" preserveAspectRatio="none">
            <path ref={shadeRef} className={s.shade} />
            <path ref={cableRef} className={s.wire} />
            <g ref={plugRef} className={s.plug}>
              <g className={s.plugBody}>
                <rect x="-22" y="-7" width="22" height="14" rx="4" />
                <rect x="0" y="-4" width="12" height="8" rx="1.5" className={s.plugTip} />
              </g>
            </g>
          </svg>
        )}
      </div>
    </section>
  );
}
