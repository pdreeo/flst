'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { CHRONOLOGY, LATEST, RELEASES, indexOf, releaseMs, spotifyAlbumUrl } from '@/lib/releases';
import { duration, pad2, shortDate } from '@/lib/format';
import { EASE, finePointer, gsap, prefersReducedMotion, ScrollTrigger } from '@/lib/gsap';
import { Cover } from '@/components/ui/Picture';
import { useMotion } from '@/components/motion/MotionProvider';
import { useRelease } from '@/components/release/ReleaseProvider';
import s from './Masthead.module.css';

/** the opening flips through the white-ground covers in release order and lands on the newest */
const FRAMES = [...CHRONOLOGY.filter((r) => r.cover.whiteGround && r.slug !== LATEST.slug), LATEST].map((r) => ({
  slug: r.slug,
  title: r.title,
  date: r.date,
}));

const LETTERS = ['f', 'l', 's', 't', '.'];
const BASE_WIDTH = 108;

/**
 * The first screen: the name, worn like an old print, over a contact sheet of every cover.
 * The cover under the pointer (or the finger, on a phone) opens up in place; the rest stay small.
 */
export function Masthead() {
  const { stage, setReady, scrollTo } = useMotion();
  const { open } = useRelease();
  const rootRef = useRef<HTMLElement>(null);
  const markRef = useRef<HTMLHeadingElement>(null);
  const stripRef = useRef<HTMLUListElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const flipRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLParagraphElement>(null);
  const played = useRef(false);
  const [active, setActive] = useState(0);
  const hoverTimer = useRef(0);

  // ---------------------------------------------------------------- entrance (the opening is unchanged)
  useLayoutEffect(() => {
    if (stage === 'boot' || played.current) return;
    played.current = true;
    const root = rootRef.current!;
    const reduce = prefersReducedMotion();
    const objects = gsap.utils.toArray<HTMLElement>('[data-obj]', root);
    const letters = gsap.utils.toArray<HTMLElement>('[data-letter]', markRef.current!);
    const lines = gsap.utils.toArray<HTMLElement>('[data-line]', root);
    const latest = root.querySelector<HTMLElement>(`[data-obj="${LATEST.slug}"] [data-art]`)!;
    const latestItem = root.querySelector<HTMLElement>(`[data-obj="${LATEST.slug}"]`)!;
    const others = objects.filter((o) => o !== latestItem);

    gsap.set(objects, { opacity: 0 });
    gsap.set(letters, { yPercent: reduce ? 0 : 105, opacity: reduce ? 0 : 1 });
    gsap.set(lines, { opacity: 0 });
    document.documentElement.classList.add('hydrated');

    // lead: the name rises (gaps shrink as it goes, so it reads as one wave)
    // support: the rest of the sheet arrives behind the newest cover, nearest first
    // decoration: the small lines fade in place
    const settle = (tl: gsap.core.Timeline, at: number) => {
      if (reduce) {
        tl.to([...letters, ...others, ...lines], { opacity: 1, duration: 0.5, ease: 'none' }, at);
        return;
      }
      tl.to(letters, { yPercent: 0, duration: 0.95, stagger: { amount: 0.22, ease: 'power2.out' }, ease: EASE.out }, at);
      tl.fromTo(
        others,
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.8, stagger: { amount: 0.4, ease: 'power1.out' }, ease: EASE.out },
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
        gsap.set(objects, { opacity: 1, y: 0 });
        gsap.set(lines, { opacity: 1 });
        intro.style.display = 'none';
        setReady();
      };
      // the last frame becomes the newest cover on the sheet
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
            gsap.set(latestItem, { opacity: 1 });
            gsap.to(intro, { opacity: 0, duration: 0.25, ease: 'none', onComplete: finish });
          },
        });
      }, land);
      tl.to(counter, { opacity: 0, duration: 0.2, ease: 'none' }, land);
      tl.to(intro.querySelector('[data-intro-bg]'), { opacity: 0, duration: 0.6, ease: 'none' }, land + 0.35);
      settle(tl, land + 0.45);
      ready.then(() => {
        if (done) return;
        // landed mid-page (scroll restoration): the opening would aim at a cover off screen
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
    tl.fromTo(latestItem, { opacity: 0, y: reduce ? 0 : 24 }, { opacity: 1, y: 0, duration: 1, ease: EASE.out }, 0);
    settle(tl, 0.05);
  }, [stage, setReady]);

  // ---------------------------------------------------------------- the open cover's size: as large as the screen allows
  useEffect(() => {
    const strip = stripRef.current!;
    const size = () => {
      const n = RELEASES.length;
      const gap = parseFloat(getComputedStyle(strip).columnGap) || 6;
      const w = strip.clientWidth - gap * (n - 1);
      const room = window.innerHeight - (markRef.current?.getBoundingClientRect().bottom ?? 260) - 190;
      const open = Math.max(200, Math.min(w * 0.3, room));
      // the open cover takes `g` shares; every other cover takes one
      const g = ((n - 1) * open) / Math.max(1, w - open);
      strip.style.setProperty('--g', g.toFixed(3));
      strip.style.setProperty('--open', `${Math.round(open)}px`);
      // closed covers stand like record spines: narrow, a little over half as tall
      strip.style.setProperty('--spine', `${Math.round(Math.max(120, open * 0.58))}px`);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(strip);
    window.addEventListener('resize', size);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', size);
    };
  }, []);

  // ---------------------------------------------------------------- phones: the cover nearest the centre is the open one
  useEffect(() => {
    const strip = stripRef.current!;
    const mq = window.matchMedia('(max-width: 719px)');
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (!mq.matches) return;
        const mid = strip.scrollLeft + strip.clientWidth / 2;
        const items = Array.from(strip.children) as HTMLElement[];
        let best = 0;
        let dist = Infinity;
        items.forEach((el, i) => {
          const c = el.offsetLeft + el.offsetWidth / 2;
          const d = Math.abs(c - mid);
          if (d < dist) {
            dist = d;
            best = i;
          }
        });
        setActive(best);
      });
    };
    strip.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      strip.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // ---------------------------------------------------------------- the name swells where the pointer passes
  useEffect(() => {
    if (stage !== 'ready' || !finePointer() || prefersReducedMotion()) return;
    const mark = markRef.current!;
    const letters = gsap.utils.toArray<HTMLElement>('[data-letter]', mark);
    const setters = letters.map((el) => gsap.quickTo(el, '--w', { duration: 0.7, ease: 'power3.out' }));
    const root = rootRef.current!;
    const onMove = (e: PointerEvent) => {
      const r = mark.getBoundingClientRect();
      if (e.clientY > r.bottom + 80) {
        setters.forEach((set) => set(BASE_WIDTH));
        return;
      }
      letters.forEach((el, i) => {
        const b = el.getBoundingClientRect();
        const d = Math.abs(e.clientX - (b.left + b.width / 2)) / (r.width * 0.32);
        setters[i](BASE_WIDTH + (125 - BASE_WIDTH) * Math.max(0, 1 - d) - 18 * Math.min(1, d) * 0.4);
      });
    };
    const onLeave = () => setters.forEach((set) => set(BASE_WIDTH));
    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerleave', onLeave);
    return () => {
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerleave', onLeave);
    };
  }, [stage]);

  // ---------------------------------------------------------------- the nav shows the name once this screen is gone
  useEffect(() => {
    if (stage !== 'ready') return;
    const logo = document.getElementById('nav-logo');
    const st = ScrollTrigger.create({
      trigger: rootRef.current,
      start: '45% top',
      end: 'max',
      onToggle: (self) => {
        if (!logo) return;
        if (self.isActive) logo.setAttribute('data-on', '');
        else logo.removeAttribute('data-on');
      },
    });
    return () => st.kill();
  }, [stage]);

  const choose = useCallback((i: number, now = false) => {
    window.clearTimeout(hoverTimer.current);
    if (now) setActive(i);
    // a short intent delay: sweeping across the sheet doesn't flick every cover open
    else hoverTimer.current = window.setTimeout(() => setActive(i), 70);
  }, []);

  const onKey = (e: React.KeyboardEvent<HTMLUListElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const next = gsap.utils.clamp(0, RELEASES.length - 1, active + (e.key === 'ArrowRight' ? 1 : -1));
    const btn = stripRef.current?.querySelectorAll<HTMLButtonElement>('[data-art]')[next];
    btn?.focus();
    btn?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  };

  return (
    <section ref={rootRef} id="inicio" className={s.masthead} aria-labelledby="masthead-title">
      <h1 ref={markRef} id="masthead-title" className={`worn ${s.mark}`} aria-label="FLST">
        {LETTERS.map((l, i) => (
          <span key={i} className={s.letterMask} aria-hidden="true">
            <span className={s.letter} data-letter data-enter>
              {l}
            </span>
          </span>
        ))}
      </h1>

      <div className={s.meta} data-line data-enter>
        <p className={s.metaLabel}>(novo single)</p>
        <p className={s.metaNew}>
          <a
            href="#destaque"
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

      <ul
        ref={stripRef}
        className={s.strip}
        aria-label="capas de todos os lançamentos"
        onKeyDown={onKey}
      >
        {RELEASES.map((r, i) => {
          const on = i === active;
          const feat = r.tracks.find((t) => t.featuring)?.featuring;
          return (
            <li
              key={r.slug}
              className={s.item}
              data-obj={r.slug}
              data-active={on ? '' : undefined}
              data-side={i > RELEASES.length / 2 ? 'end' : 'start'}
              data-enter
              onPointerEnter={(e) => e.pointerType === 'mouse' && choose(i)}
            >
              <div className={s.caption} aria-hidden={!on}>
                <p className={`num ${s.capIndex}`}>({pad2(indexOf(r.slug))})</p>
                <p className={`worn ${s.capTitle}`}>{r.title}</p>
                <p className={s.capMeta}>
                  <span>single</span>
                  <time dateTime={r.date}>{shortDate(r.date)}</time>
                  <span className="num">{duration(releaseMs(r))}</span>
                  {feat && <span>com {feat}</span>}
                </p>
                <a
                  className={s.capLink}
                  href={spotifyAlbumUrl(r)}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={on ? 0 : -1}
                  data-cursor="spotify"
                >
                  ouvir no spotify
                </a>
              </div>
              <button
                type="button"
                className={s.art}
                data-art
                data-slug={r.slug}
                data-ground={r.cover.whiteGround ? 'white' : undefined}
                data-cursor={on ? 'abrir' : r.title}
                aria-label={`${r.title}, abrir detalhes`}
                onFocus={() => choose(i, true)}
                onClick={(e) => (on ? open(r.slug, e.currentTarget) : choose(i, true))}
                onDoubleClick={(e) => open(r.slug, e.currentTarget)}
              >
                <Cover
                  slug={r.slug}
                  alt={r.cover.alt}
                  sizes="(max-width: 719px) 62vw, 30vw"
                  priority={i < 6}
                  imgClassName={s.img}
                />
              </button>
            </li>
          );
        })}
      </ul>

      <div className={s.foot} data-line data-enter>
        <p>projeto musical de Flosther</p>
        <p className={s.hint}>
          <span className={s.hintPointer}>(passe o cursor pelas capas)</span>
          <span className={s.hintTouch}>(deslize pelas capas)</span>
        </p>
        <a
          href="#arquivo"
          className={s.footLink}
          onClick={(e) => {
            e.preventDefault();
            scrollTo('#arquivo');
          }}
        >
          ({RELEASES.length}) arquivo completo
        </a>
      </div>

      {/* opening: the archive flips by in release order and lands on the newest cover */}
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
