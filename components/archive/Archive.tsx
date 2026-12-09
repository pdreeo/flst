'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { STATS } from '@/lib/releases';
import { gsap, prefersReducedMotion, ScrollTrigger } from '@/lib/gsap';
import { useMotion } from '@/components/motion/MotionProvider';
import { Walk } from './Walk';
import { IndexList } from './IndexList';
import s from './Archive.module.css';

type View = 'objetos' | 'lista';

export function Archive() {
  const [view, setView] = useState<View>('objetos');
  const bodyRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollTo } = useMotion();
  const switching = useRef(false);

  const switchTo = (next: View) => {
    if (next === view || switching.current) return;
    switching.current = true;
    const body = bodyRef.current!;
    const reduce = prefersReducedMotion();
    // keep the reader at the top of the archive whichever view they pick
    const top = sectionRef.current!.getBoundingClientRect().top + window.scrollY;
    gsap.to(body, {
      opacity: 0,
      duration: reduce ? 0.12 : 0.22,
      ease: 'power1.in',
      onComplete: () => {
        setView(next);
        scrollTo(top, { immediate: true });
      },
    });
  };

  useLayoutEffect(() => {
    const body = bodyRef.current!;
    if (!switching.current) return;
    switching.current = false;
    gsap.fromTo(body, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: 'none', clearProps: 'opacity' });
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, [view]);

  const head = (
    <div className={s.head}>
      <h2 id="arquivo-title" className={`title ${s.h2}`}>
        arquivo.
      </h2>
      <p className={`label ${s.stats}`}>
        <span className="num">{STATS.releases} lançamentos</span>
        <span className="num">{STATS.tracks} faixas</span>
        <span className="num">
          {Math.floor(STATS.totalMs / 60000)} min {String(Math.floor(STATS.totalMs / 1000) % 60).padStart(2, '0')} s
        </span>
      </p>
      <div className={s.toggle} role="group" aria-label="modo de exibição do arquivo">
        {(['objetos', 'lista'] as View[]).map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={view === v}
            className={s.option}
            onClick={() => switchTo(v)}
          >
            {v}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <section ref={sectionRef} id="arquivo" className={s.archive} aria-labelledby="arquivo-title" data-view={view}>
      <div ref={bodyRef} className={s.body}>
        {view === 'objetos' ? (
          <Walk head={head} />
        ) : (
          <>
            <div className={s.listHead}>{head}</div>
            <IndexList />
          </>
        )}
      </div>
    </section>
  );
}
