'use client';

import Lenis from 'lenis';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { finePointer, gsap, prefersReducedMotion, registerGsap, ScrollTrigger } from '@/lib/gsap';

/** boot: before hydration decided anything; intro: the opening owns the screen; ready: page is live */
type Stage = 'boot' | 'intro' | 'ready';

type MotionApi = {
  stage: Stage;
  setReady: () => void;
  reduced: boolean;
  scrollTo: (target: string | number | HTMLElement, opts?: { immediate?: boolean; offset?: number }) => void;
  lock: () => void;
  unlock: () => void;
};

const MotionContext = createContext<MotionApi | null>(null);

export function useMotion() {
  const ctx = useContext(MotionContext);
  if (!ctx) throw new Error('useMotion outside MotionProvider');
  return ctx;
}

export function MotionProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const [stage, setStage] = useState<Stage>('boot');
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    registerGsap();
    setStage(document.documentElement.classList.contains('intro') ? 'intro' : 'ready');
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(prefersReducedMotion());
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // smooth scrolling only for wheel/trackpad; touch keeps native momentum
  useEffect(() => {
    if (prefersReducedMotion() || !finePointer()) return;
    // a softer glide: lower lerp = longer, smoother deceleration after each wheel tick
    const lenis = new Lenis({ lerp: 0.075, wheelMultiplier: 0.9, smoothWheel: true, syncTouch: false });
    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // the opening owns the scroll
  useEffect(() => {
    if (stage !== 'intro') return;
    const html = document.documentElement;
    html.style.overflow = 'hidden';
    lenisRef.current?.stop();
    return () => {
      html.style.overflow = '';
      lenisRef.current?.start();
    };
  }, [stage]);

  const scrollTo = useCallback<MotionApi['scrollTo']>((target, opts = {}) => {
    const lenis = lenisRef.current;
    const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
    if (lenis) {
      lenis.scrollTo(el ?? 0, {
        offset: opts.offset ?? 0,
        immediate: opts.immediate,
        duration: 1.4,
        easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
      });
      return;
    }
    const top =
      typeof el === 'number'
        ? el
        : el
          ? el.getBoundingClientRect().top + window.scrollY + (opts.offset ?? 0)
          : 0;
    window.scrollTo({ top, behavior: opts.immediate || prefersReducedMotion() ? 'auto' : 'smooth' });
  }, []);

  const lock = useCallback(() => {
    lenisRef.current?.stop();
    document.documentElement.style.overflow = 'hidden';
  }, []);
  const unlock = useCallback(() => {
    document.documentElement.style.overflow = '';
    lenisRef.current?.start();
  }, []);

  const setReady = useCallback(() => {
    try {
      sessionStorage.setItem('flst:intro', '1');
    } catch {}
    document.documentElement.classList.remove('intro');
    setStage('ready');
  }, []);

  const api = useMemo(
    () => ({ stage, setReady, reduced, scrollTo, lock, unlock }),
    [stage, setReady, reduced, scrollTo, lock, unlock],
  );

  return <MotionContext.Provider value={api}>{children}</MotionContext.Provider>;
}
