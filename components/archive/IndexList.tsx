'use client';

import { useEffect, useRef } from 'react';
import { HIDDEN_RELEASES, RELEASES, indexOf, releaseMs, spotifyAlbumUrl } from '@/lib/releases';
import { duration, pad2, shortDate } from '@/lib/format';
import { finePointer, gsap, prefersReducedMotion } from '@/lib/gsap';
import { Cover, coverSrc } from '@/components/ui/Picture';
import { useRelease } from '@/components/release/ReleaseProvider';
import { CoverPreview } from './preview-gl';
import s from './IndexList.module.css';

export function IndexList() {
  const listRef = useRef<HTMLOListElement>(null);
  const floatRef = useRef<HTMLDivElement>(null);
  const fallbackRef = useRef<HTMLImageElement>(null);
  const { open } = useRelease();

  // rows arrive in sequence the first time the index comes into view
  useEffect(() => {
    const list = listRef.current!;
    const rows = list.querySelectorAll('[data-row]');
    if (prefersReducedMotion()) return;
    const tween = gsap.fromTo(
      rows,
      { yPercent: 60, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        duration: 0.7,
        stagger: { amount: 0.4, ease: 'power2.out' },
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: list, start: 'top 85%', once: true },
      },
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      gsap.set(rows, { clearProps: 'transform,opacity' });
    };
  }, []);

  // cover follows the pointer, distorted by its speed
  useEffect(() => {
    if (!finePointer()) return;
    const list = listRef.current!;
    const float = floatRef.current!;
    const reduce = prefersReducedMotion();
    // a fresh canvas per mount: a context lost on unmount can't be reused
    const canvas = document.createElement('canvas');
    canvas.className = s.canvas;
    canvas.setAttribute('aria-hidden', 'true');
    const fallback = fallbackRef.current!;
    const gl = reduce ? null : CoverPreview.create(canvas);
    if (gl) {
      float.prepend(canvas);
      gl.resize();
      fallback.style.display = 'none';
    }

    const fx = gsap.quickTo(float, 'x', { duration: reduce ? 0 : 0.55, ease: 'power3.out' });
    const fy = gsap.quickTo(float, 'y', { duration: reduce ? 0 : 0.55, ease: 'power3.out' });
    let lastX = 0;
    let lastY = 0;
    let lastT = performance.now();
    let current: string | null = null;

    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      const dt = Math.max(16, now - lastT);
      const vx = (e.clientX - lastX) / dt;
      const vy = (e.clientY - lastY) / dt;
      lastX = e.clientX;
      lastY = e.clientY;
      lastT = now;
      fx(e.clientX);
      fy(e.clientY);
      gl?.velocity(gsap.utils.clamp(-1, 1, vx * 0.5), gsap.utils.clamp(-1, 1, -vy * 0.5));
      const row = (e.target as HTMLElement).closest<HTMLElement>('[data-row]');
      const slug = row?.dataset.slug ?? null;
      if (slug === current) return;
      current = slug;
      if (!slug) {
        gl?.hide();
        gsap.to(float, { opacity: gl ? 1 : 0, duration: 0.2, ease: 'none' });
        return;
      }
      if (gl) {
        gl.show(coverSrc(slug, 960));
        gsap.set(float, { opacity: 1 });
      } else {
        fallback.src = coverSrc(slug, 480);
        gsap.to(float, { opacity: 1, duration: 0.2, ease: 'none' });
      }
    };
    const onLeave = () => {
      current = null;
      gl?.hide();
      if (!gl) gsap.to(float, { opacity: 0, duration: 0.2, ease: 'none' });
    };
    // warm the textures once the pointer reaches the list
    const warm = () => RELEASES.forEach((r) => gl?.load(coverSrc(r.slug, 960)));
    const onResize = () => gl?.resize();

    list.addEventListener('pointermove', onMove);
    list.addEventListener('pointerleave', onLeave);
    list.addEventListener('pointerenter', warm, { once: true });
    window.addEventListener('resize', onResize);
    return () => {
      list.removeEventListener('pointermove', onMove);
      list.removeEventListener('pointerleave', onLeave);
      list.removeEventListener('pointerenter', warm);
      window.removeEventListener('resize', onResize);
      gl?.destroy();
      canvas.remove();
      fallback.style.display = '';
    };
  }, []);

  return (
    <div className={s.wrap}>
      <div className={s.head} aria-hidden="true">
        <span>nº</span>
        <span>título</span>
        <span className={s.hDate}>lançamento</span>
        <span className={s.hDur}>duração</span>
        <span />
      </div>
      <ol ref={listRef} className={s.list}>
        {[...RELEASES, ...HIDDEN_RELEASES].map((r) => {
          const feat = r.tracks.find((t) => t.featuring)?.featuring;
          return (
            <li key={r.slug} className={s.item} data-row data-slug={r.slug} data-hidden={r.hidden ? '' : undefined}>
              <button
                type="button"
                className={s.row}
                data-slug={r.slug}
                data-cursor="abrir"
                onClick={(e) => open(r.slug, e.currentTarget.querySelector('[data-thumb]'))}
              >
                <span className={`label num ${s.num}`}>{r.hidden ? 'antiga' : pad2(indexOf(r.slug))}</span>
                <span className={s.thumb} data-thumb data-slug={r.slug}>
                  <Cover slug={r.slug} alt="" sizes="56px" />
                </span>
                <span className={s.name}>
                  <span className={`worn ${s.titleText}`}>{r.title}</span>
                  {feat && <span className={`label ${s.feat}`}>com {feat}</span>}
                </span>
                <time className={`num ${s.date}`} dateTime={r.date}>
                  {shortDate(r.date)}
                </time>
                <span className={`num ${s.dur}`}>{duration(releaseMs(r))}</span>
              </button>
              <a
                className={s.out}
                href={spotifyAlbumUrl(r)}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="spotify"
                aria-label={`ouvir ${r.title} no spotify`}
              >
                spotify
              </a>
            </li>
          );
        })}
      </ol>

      <div ref={floatRef} className={s.float} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={fallbackRef} className={s.fallback} alt="" />
      </div>
    </div>
  );
}
