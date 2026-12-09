'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import { CHRONOLOGY, LATEST, bySlug } from '@/lib/releases';
import { shortDate } from '@/lib/format';
import { EASE, finePointer, gsap, prefersReducedMotion, ScrollTrigger } from '@/lib/gsap';
import { Cover } from '@/components/ui/Picture';
import { useMotion } from '@/components/motion/MotionProvider';
import { useRelease } from '@/components/release/ReleaseProvider';
import s from './Hero.module.css';

/**
 * A still life. Every object is a whole cover whose white ground is the page's white.
 * x / y / size in viewport units — `d` landscape, `m` portrait. depth drives parallax.
 */
type Placement = { x: number; y: number; s: number };
const OBJECTS: { slug: string; d: Placement; m?: Placement; depth: number }[] = [
  { slug: 'alta', d: { x: 1.5, y: 10, s: 13 }, depth: 0.3 },
  { slug: 'enfants-riches-deprimes', d: { x: 21, y: 13, s: 17 }, m: { x: -4, y: 9, s: 42 }, depth: 0.45 },
  { slug: 'agosto', d: { x: 39, y: 7, s: 17 }, depth: 0.4 },
  { slug: 'jogados-no-quarto', d: { x: 56, y: 12, s: 18 }, m: { x: 57, y: 31, s: 42 }, depth: 0.6 },
  { slug: 'evento-raro', d: { x: 3, y: 19, s: 24 }, m: { x: -2, y: 35, s: 50 }, depth: 0.85 },
  { slug: 'foton', d: { x: 47, y: 31, s: 25 }, m: { x: 27, y: 51, s: 58 }, depth: 0.95 },
  { slug: LATEST.slug, d: { x: 72, y: 13, s: 26 }, m: { x: 40, y: 7, s: 60 }, depth: 0.75 },
];

/** the opening flips through the white-ground covers in release order and lands on the newest */
const FRAMES = [...CHRONOLOGY.filter((r) => r.cover.whiteGround && r.slug !== LATEST.slug), LATEST].map((r) => ({
  slug: r.slug,
  title: r.title,
  date: r.date,
}));

const LETTERS = ['F', 'L', 'S', 'T'];

export function Hero() {
  const { stage, setReady, scrollTo } = useMotion();
  const { open } = useRelease();
  const rootRef = useRef<HTMLElement>(null);
  const markRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const flipRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLParagraphElement>(null);
  const played = useRef(false);

  // ---------------------------------------------------------------- entrance
  useLayoutEffect(() => {
    if (stage === 'boot' || played.current) return;
    played.current = true;
    const root = rootRef.current!;
    const reduce = prefersReducedMotion();
    const objects = gsap.utils.toArray<HTMLElement>('[data-obj]', root);
    const letters = gsap.utils.toArray<HTMLElement>('[data-letter]', markRef.current!);
    const lines = gsap.utils.toArray<HTMLElement>('[data-line]', root);
    const latest = root.querySelector<HTMLElement>(`[data-obj="${LATEST.slug}"]`)!;
    const others = objects.filter((o) => o !== latest);

    gsap.set(objects, { opacity: 0 });
    gsap.set(letters, { yPercent: reduce ? 0 : 105, opacity: reduce ? 0 : 1 });
    gsap.set(lines, { opacity: 0 });
    document.documentElement.classList.add('hydrated');

    // lead: the name rises (gaps shrink as it goes, so it reads as one wave)
    // support: the other objects arrive with it, eased out from the newest one
    // decoration: the two lines fade in place
    const settle = (tl: gsap.core.Timeline, at: number) => {
      if (reduce) {
        tl.to([...letters, ...others, ...lines], { opacity: 1, duration: 0.5, ease: 'none' }, at);
        return;
      }
      tl.to(letters, { yPercent: 0, duration: 0.95, stagger: { amount: 0.22, ease: 'power2.out' }, ease: EASE.out }, at);
      tl.fromTo(
        others,
        { opacity: 0, scale: 0.92 },
        { opacity: 1, scale: 1, duration: 0.8, stagger: { amount: 0.36, from: 'end', ease: 'power1.out' }, ease: EASE.out },
        at + 0.08,
      );
      tl.to(lines, { opacity: 1, duration: 0.5, ease: 'none' }, at + 0.55);
    };

    if (stage === 'intro' && introRef.current && flipRef.current) {
      const intro = introRef.current;
      const flip = flipRef.current;
      const frames = gsap.utils.toArray<HTMLElement>('[data-frame]', flip);
      const counter = counterRef.current!;
      const imgs = frames.map((f) => f.querySelector('img')!);
      const ready = Promise.race([
        Promise.all(imgs.map((img) => img.decode().catch(() => undefined))),
        new Promise((r) => setTimeout(r, 1000)),
      ]);
      const tl = gsap.timeline({ paused: true });
      gsap.set(frames, { visibility: 'hidden' });
      gsap.set(flip, { opacity: 0, scale: 0.96 });
      tl.to(flip, { opacity: 1, scale: 1, duration: 0.4 }, 0.1);
      const step = 0.13;
      frames.forEach((f, i) => {
        const at = 0.18 + i * step;
        tl.set(f, { visibility: 'visible' }, at);
        if (i > 0) tl.set(frames[i - 1], { visibility: 'hidden' }, at);
        tl.call(
          () => {
            counter.textContent = `${shortDate(FRAMES[i].date)}  ${FRAMES[i].title}`;
          },
          undefined,
          at,
        );
      });
      const land = 0.18 + frames.length * step + 0.28;
      let done = false;
      let morph: gsap.core.Tween | null = null;
      // hand the screen over: everything at rest, the opening gone
      const finish = () => {
        if (done) return;
        done = true;
        tl.kill();
        morph?.kill();
        gsap.set(letters, { yPercent: 0, opacity: 1 });
        gsap.set(objects, { opacity: 1, scale: 1 });
        gsap.set(lines, { opacity: 1 });
        intro.style.display = 'none';
        setReady();
      };
      // the last frame becomes the newest object in the still life
      tl.add(() => {
        const from = flip.getBoundingClientRect();
        const to = latest.getBoundingClientRect();
        morph = gsap.to(flip, {
          x: to.left - from.left + (to.width - from.width) / 2,
          y: to.top - from.top + (to.height - from.height) / 2,
          scale: to.width / from.width,
          duration: 1,
          ease: EASE.inOut,
          onComplete: () => {
            gsap.set(latest, { opacity: 1 });
            gsap.to(intro, { opacity: 0, duration: 0.25, ease: 'none', onComplete: finish });
          },
        });
      }, land);
      tl.to(counter, { opacity: 0, duration: 0.2, ease: 'none' }, land);
      tl.to(intro.querySelector('[data-intro-bg]'), { opacity: 0, duration: 0.6, ease: 'none' }, land + 0.35);
      settle(tl, land + 0.45);
      ready.then(() => {
        if (done) return;
        // landed mid-page (scroll restoration): the opening would aim at an object off screen
        if (window.scrollY > 10) finish();
        else tl.play();
      });

      // any input skips the opening
      const skip = () => finish();
      window.addEventListener('keydown', skip, { once: true });
      intro.addEventListener('pointerdown', skip, { once: true });
      window.addEventListener('wheel', skip, { once: true, passive: true });
      window.addEventListener('touchmove', skip, { once: true, passive: true });
      return () => {
        window.removeEventListener('keydown', skip);
        window.removeEventListener('wheel', skip);
        window.removeEventListener('touchmove', skip);
      };
    }

    const tl = gsap.timeline({ delay: 0.1 });
    tl.fromTo(
      latest,
      { opacity: 0, scale: reduce ? 1 : 0.92 },
      { opacity: 1, scale: 1, duration: 1, ease: EASE.out },
      0,
    );
    settle(tl, 0.05);
  }, [stage, setReady]);

  // ---------------------------------------------------------------- scroll: the name leaves for the nav
  useEffect(() => {
    if (stage !== 'ready') return;
    const root = rootRef.current!;
    const mark = markRef.current!;
    const logo = document.getElementById('nav-logo');
    const logoGlyph = logo?.querySelector<HTMLElement>('.wordmark');
    const reduce = prefersReducedMotion();
    const ctx = gsap.context(() => {
      const objects = gsap.utils.toArray<HTMLElement>('[data-obj]', root);
      if (!reduce) {
        objects.forEach((o) => {
          const depth = Number(o.dataset.depth);
          gsap.to(o, {
            // nearer objects leave faster: the still life comes apart in depth, not all at once
            yPercent: -15 - depth * 75,
            ease: 'none',
            scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: true },
          });
        });
      }

      const onLogo = (on: boolean) => {
        if (!logo) return;
        if (on) logo.setAttribute('data-on', '');
        else logo.removeAttribute('data-on');
        mark.style.visibility = on ? 'hidden' : '';
      };

      if (reduce || !logoGlyph) {
        ScrollTrigger.create({
          trigger: root,
          start: 'bottom 40%',
          end: 'max',
          onToggle: (self) => onLogo(self.isActive),
        });
        gsap.to(mark, {
          opacity: 0,
          ease: 'none',
          scrollTrigger: { trigger: root, start: 'top top', end: '40% top', scrub: true },
        });
        return;
      }

      // fixed wordmark → nav logo; measured without transforms, re-measured on resize
      gsap.fromTo(
        mark,
        { x: 0, y: 0, scale: 1 },
        {
          x: () => logoGlyph.getBoundingClientRect().left - mark.offsetLeft,
          y: () => logoGlyph.getBoundingClientRect().top - mark.offsetTop,
          scale: () => logoGlyph.getBoundingClientRect().height / mark.offsetHeight,
          ease: 'none',
          immediateRender: false,
          scrollTrigger: {
            trigger: root,
            start: 'top top',
            end: '75% top',
            scrub: 0.4,
            invalidateOnRefresh: true,
            onUpdate: (self) => onLogo(self.progress > 0.995),
            onLeave: () => onLogo(true),
            onEnterBack: () => onLogo(false),
          },
        },
      );
    }, root);
    return () => ctx.revert();
  }, [stage]);

  // ---------------------------------------------------------------- pointer depth
  useEffect(() => {
    if (stage !== 'ready' || !finePointer() || prefersReducedMotion()) return;
    const root = rootRef.current!;
    const inners = gsap.utils.toArray<HTMLElement>('[data-depth-inner]', root).map((el) => ({
      el,
      depth: Number(el.dataset.depthInner),
      x: gsap.quickTo(el, 'x', { duration: 1.1, ease: 'power3.out' }),
      y: gsap.quickTo(el, 'y', { duration: 1.1, ease: 'power3.out' }),
    }));
    const onMove = (e: PointerEvent) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      for (const i of inners) {
        i.x(nx * -46 * i.depth);
        i.y(ny * -30 * i.depth);
      }
    };
    root.addEventListener('pointermove', onMove);
    return () => root.removeEventListener('pointermove', onMove);
  }, [stage]);

  return (
    <section ref={rootRef} id="inicio" className={s.hero} aria-labelledby="hero-title">
      <h1 id="hero-title" className="sr-only">
        FLST
      </h1>

      <ul className={s.stage} aria-label="objetos das capas">
        {OBJECTS.map((o) => {
          const r = bySlug(o.slug)!;
          const m = o.m;
          return (
            <li
              key={o.slug}
              className={s.obj}
              data-obj={o.slug}
              data-depth={o.depth}
              data-portrait={m ? '' : undefined}
              data-enter
              style={
                {
                  '--x': o.d.x,
                  '--y': o.d.y,
                  '--s': o.d.s,
                  '--mx': m?.x ?? 0,
                  '--my': m?.y ?? 0,
                  '--ms': m?.s ?? 0,
                  zIndex: Math.round(o.depth * 10),
                } as React.CSSProperties
              }
            >
              <div className={s.depth} data-depth-inner={o.depth}>
                <button
                  type="button"
                  className={s.objButton}
                  data-slug={r.slug}
                  data-cursor={r.title}
                  aria-label={`abrir ${r.title}`}
                  onClick={(e) => open(r.slug, e.currentTarget)}
                >
                  <Cover
                    slug={r.slug}
                    alt=""
                    sizes={`(orientation: portrait) ${m?.s ?? 40}vw, ${o.d.s}vw`}
                    priority
                    imgClassName={s.img}
                  />
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      <p className={s.bio} data-line data-enter>
        projeto musical de Flosther
      </p>

      <div className={s.lines}>
        <p className={`${s.line} ${s.lineNew}`} data-line data-enter>
          <span className={s.newLabel}>novo single</span>
          <a
            href="#destaque"
            className={s.newLink}
            data-cursor="ouvir"
            onClick={(e) => {
              e.preventDefault();
              scrollTo('#destaque');
            }}
          >
            {LATEST.title}
          </a>
          <time className="num" dateTime={LATEST.date}>
            {shortDate(LATEST.date)}
          </time>
        </p>
      </div>

      <div ref={markRef} className={s.mark} aria-hidden="true">
        {LETTERS.map((l) => (
          <span key={l} className={s.letterMask}>
            <span className={s.letter} data-letter data-enter>
              {l}
            </span>
          </span>
        ))}
      </div>

      {/* opening: the archive flips by in release order and lands on the newest object */}
      <div ref={introRef} className={s.intro} aria-hidden="true">
        <div className={s.introBg} data-intro-bg />
        <div ref={flipRef} className={s.flip}>
          {FRAMES.map((f) => (
            <div key={f.slug} className={s.frame} data-frame>
              <Cover slug={f.slug} alt="" sizes="(orientation: portrait) 60vw, 26vw" priority imgClassName={s.img} />
            </div>
          ))}
        </div>
        <p ref={counterRef} className={`label ${s.counter}`} />
      </div>
    </section>
  );
}
