'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { bySlug, CHRONOLOGY, releaseMs, spotifyAlbumUrl, spotifyEmbedUrl } from '@/lib/releases';
import { duration, longDate, pad2 } from '@/lib/format';
import { EASE, gsap, prefersReducedMotion } from '@/lib/gsap';
import { Cover } from '@/components/ui/Picture';
import { useMotion } from '@/components/motion/MotionProvider';
import s from './ReleaseDialog.module.css';

type Props = {
  slug: string | null;
  originRef: RefObject<HTMLElement | null>;
  onClose: () => void;
  onNavigate: (slug: string) => void;
};

function inViewport(r: DOMRect) {
  return r.width > 0 && r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth;
}

export function ReleaseDialog({ slug, originRef, onClose, onNavigate }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const artRef = useRef<HTMLDivElement>(null);
  const infoRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState<string | null>(null);
  const busy = useRef(false);
  const direction = useRef(1);
  const { lock, unlock } = useMotion();

  const release = current ? bySlug(current) : null;
  const position = release ? CHRONOLOGY.findIndex((r) => r.slug === release.slug) : -1;
  const older = position > 0 ? CHRONOLOGY[position - 1] : null;
  const newer = position >= 0 && position < CHRONOLOGY.length - 1 ? CHRONOLOGY[position + 1] : null;

  // follow the requested slug
  useEffect(() => {
    if (slug && !current) {
      setCurrent(slug);
    } else if (slug && current && slug !== current) {
      const reduce = prefersReducedMotion();
      const parts = [artRef.current, infoRef.current];
      // newer releases enter from the right, older from the left
      const order = (x: string) => CHRONOLOGY.findIndex((r) => r.slug === x);
      direction.current = order(slug) > order(current) ? 1 : -1;
      gsap.killTweensOf(parts);
      gsap.to(parts, {
        opacity: 0,
        x: reduce ? 0 : -28 * direction.current,
        duration: 0.16,
        ease: 'power1.in',
        onComplete: () => setCurrent(slug),
      });
    }
  }, [slug, current]);

  // open / swap animations run after the new content is in the DOM
  const opened = useRef(false);
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !current) return;
    const reduce = prefersReducedMotion();
    const art = artRef.current!;
    const info = infoRef.current!;
    const items = info.querySelectorAll('[data-in]');

    if (!opened.current) {
      opened.current = true;
      dialog.showModal();
      window.dispatchEvent(new CustomEvent('flst:cursor-host', { detail: dialog }));
      lock();
      dialog.scrollTop = 0;
      const origin = originRef.current;
      const from = origin?.getBoundingClientRect();
      const to = art.getBoundingClientRect();
      const tl = gsap.timeline();
      tl.fromTo(bgRef.current, { opacity: 0 }, { opacity: 1, duration: 0.32, ease: 'none' }, 0);
      tl.fromTo(barRef.current, { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0.2);
      if (!reduce && from && inViewport(from)) {
        tl.fromTo(
          art,
          {
            x: from.left - to.left,
            y: from.top - to.top,
            scaleX: from.width / to.width,
            scaleY: from.height / to.height,
            transformOrigin: '0 0',
            opacity: 1,
          },
          { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 0.8, ease: EASE.drawer },
          0,
        );
      } else {
        tl.fromTo(
          art,
          { opacity: 0, scale: reduce ? 1 : 0.96, transformOrigin: '50% 50%' },
          { opacity: 1, scale: 1, duration: 0.5 },
          0.05,
        );
      }
      tl.fromTo(info, { opacity: 1, y: 0 }, { opacity: 1, y: 0, duration: 0 }, 0);
      tl.fromTo(
        items,
        { opacity: 0, y: reduce ? 0 : 28 },
        { opacity: 1, y: 0, duration: 0.7, stagger: { amount: 0.2, ease: 'power2.out' } },
        0.18,
      );
      requestAnimationFrame(() => dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true }));
    } else {
      // swapped release: art and text travel together, from the side of the step taken
      gsap.fromTo(
        [art, info],
        { opacity: 0, x: reduce ? 0 : 28 * direction.current },
        { opacity: 1, x: 0, duration: 0.42, ease: EASE.out },
      );
      gsap.set(items, { opacity: 1, y: 0 });
    }
  }, [current, lock, originRef]);

  const requestClose = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog || busy.current) return;
    busy.current = true;
    const reduce = prefersReducedMotion();
    const art = artRef.current!;
    const origin = originRef.current;
    const from = origin?.getBoundingClientRect();
    const to = art.getBoundingClientRect();
    const tl = gsap.timeline({
      onComplete: () => {
        dialog.close();
        window.dispatchEvent(new CustomEvent('flst:cursor-host', { detail: null }));
        unlock();
        opened.current = false;
        busy.current = false;
        gsap.set([art, infoRef.current, bgRef.current, barRef.current], { clearProps: 'all' });
        setCurrent(null);
        onClose();
      },
    });
    tl.to([infoRef.current, barRef.current], { opacity: 0, duration: 0.18, ease: 'power1.in' }, 0);
    if (!reduce && from && inViewport(from) && origin && current && origin.dataset.slug === current) {
      tl.to(
        art,
        {
          x: from.left - to.left,
          y: from.top - to.top,
          scaleX: from.width / to.width,
          scaleY: from.height / to.height,
          transformOrigin: '0 0',
          duration: 0.55,
          ease: EASE.inOut,
        },
        0,
      );
      tl.to(bgRef.current, { opacity: 0, duration: 0.3, ease: 'none' }, 0.2);
      tl.set(art, { opacity: 0 });
    } else {
      tl.to(art, { opacity: 0, scale: reduce ? 1 : 0.97, duration: 0.22, ease: 'power1.in' }, 0);
      tl.to(bgRef.current, { opacity: 0, duration: 0.26, ease: 'none' }, 0.08);
    }
  }, [current, onClose, originRef, unlock]);

  // keyboard: arrows move through the chronology
  useEffect(() => {
    if (!current) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' && older) onNavigate(older.slug);
      if (e.key === 'ArrowRight' && newer) onNavigate(newer.slug);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [current, older, newer, onNavigate]);

  // external close (hash cleared by the browser)
  useEffect(() => {
    if (!slug && current && opened.current && !busy.current) requestClose();
  }, [slug, current, requestClose]);

  const ms = release ? releaseMs(release) : 0;
  const featuring = release?.tracks.find((t) => t.featuring)?.featuring;

  return (
    <dialog
      ref={dialogRef}
      className={s.dialog}
      aria-labelledby="release-title"
      onCancel={(e) => {
        e.preventDefault();
        requestClose();
      }}
    >
      <div ref={bgRef} className={s.bg} onClick={requestClose} aria-hidden="true" />
      {release && (
        <div className={s.panel} data-lenis-prevent>
          <header ref={barRef} className={s.bar}>
            <p className={`label ${s.count}`}>
              {position >= 0 ? (
                <>
                  <span className="num">{pad2(position + 1)}</span>
                  <span className={s.of}>/</span>
                  <span className="num">{pad2(CHRONOLOGY.length)}</span>
                </>
              ) : (
                <span className={s.of}>antiga</span>
              )}
            </p>
            <nav className={s.steps} aria-label="navegar entre lançamentos">
              <button
                type="button"
                className={s.step}
                disabled={!older}
                onClick={() => older && onNavigate(older.slug)}
                data-cursor={older ? older.title : undefined}
              >
                anterior
              </button>
              <button
                type="button"
                className={s.step}
                disabled={!newer}
                onClick={() => newer && onNavigate(newer.slug)}
                data-cursor={newer ? newer.title : undefined}
              >
                próximo
              </button>
            </nav>
            <button type="button" className={s.close} onClick={requestClose} data-autofocus data-magnetic>
              fechar
            </button>
          </header>

          <div className={s.body}>
            <div ref={artRef} className={s.art}>
              <Cover
                slug={release.slug}
                alt={`capa de ${release.title}: ${release.cover.alt}`}
                sizes="(max-width: 860px) 92vw, 46vw"
                priority
                imgClassName={s.img}
              />
            </div>

            <div ref={infoRef} className={s.info}>
              <h2 id="release-title" className={`title ${s.title}`} data-in>
                {release.title}
              </h2>

              <dl className={s.meta} data-in>
                <div>
                  <dt className="label">tipo</dt>
                  <dd>single</dd>
                </div>
                <div>
                  <dt className="label">lançamento</dt>
                  <dd>
                    <time dateTime={release.date}>{longDate(release.date)}</time>
                  </dd>
                </div>
                <div>
                  <dt className="label">duração</dt>
                  <dd className="num">
                    {release.tracks.length > 1 ? `${release.tracks.length} faixas, ${duration(ms)}` : duration(ms)}
                  </dd>
                </div>
                {featuring && (
                  <div>
                    <dt className="label">participação</dt>
                    <dd>{featuring}</dd>
                  </div>
                )}
                {release.tracks.some((t) => t.explicit) && (
                  <div>
                    <dt className="label">conteúdo</dt>
                    <dd>
                      <span className={s.explicit} aria-hidden="true">
                        E
                      </span>
                      explícito
                    </dd>
                  </div>
                )}
              </dl>

              {release.tracks.length > 1 && (
                <ol className={s.tracks} data-in>
                  {release.tracks.map((t, i) => (
                    <li key={t.spotifyTrackId}>
                      <span className="label num">{pad2(i + 1)}</span>
                      <span>{t.title}</span>
                      <span className="num">{duration(t.ms)}</span>
                    </li>
                  ))}
                </ol>
              )}

              <div className={s.player} data-in>
                <iframe
                  key={release.slug}
                  title={`player do spotify: ${release.title}`}
                  src={spotifyEmbedUrl(release)}
                  width="100%"
                  height="152"
                  loading="lazy"
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                />
              </div>

              <a
                className={s.link}
                href={spotifyAlbumUrl(release)}
                target="_blank"
                rel="noopener noreferrer"
                data-in
                data-cursor="spotify"
              >
                abrir {release.title} no spotify
              </a>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
