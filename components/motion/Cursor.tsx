'use client';

import { useEffect } from 'react';
import { finePointer, gsap, prefersReducedMotion } from '@/lib/gsap';
import s from './Cursor.module.css';

/**
 * The cursor is the period at the end of every FLST title, lit in the neon of the 061 logo.
 * Over anything that opens, it becomes a label saying what will open.
 *
 * Built imperatively so it can move into a modal <dialog> (the top layer paints above any z-index)
 * and back out again without React losing track of it.
 */
export function Cursor() {
  useEffect(() => {
    if (!finePointer()) return;
    const dot = document.createElement('div');
    dot.className = s.dot;
    dot.setAttribute('aria-hidden', 'true');
    const tag = document.createElement('div');
    tag.className = s.tag;
    tag.setAttribute('aria-hidden', 'true');
    const text = document.createElement('span');
    tag.append(text);
    document.body.append(dot, tag);

    const html = document.documentElement;
    html.classList.add('has-cursor');
    const reduce = prefersReducedMotion();

    gsap.set(dot, { xPercent: -50, yPercent: -50, x: -100, y: -100 });
    gsap.set(tag, { x: -100, y: -100 });
    // the system pointer stays; the neon period trails it with a soft glide
    const dx = gsap.quickTo(dot, 'x', { duration: reduce ? 0 : 0.38, ease: 'power3.out' });
    const dy = gsap.quickTo(dot, 'y', { duration: reduce ? 0 : 0.38, ease: 'power3.out' });
    const tx = gsap.quickTo(tag, 'x', { duration: reduce ? 0 : 0.45, ease: 'power3.out' });
    const ty = gsap.quickTo(tag, 'y', { duration: reduce ? 0 : 0.45, ease: 'power3.out' });

    let visible = false;
    let label: string | null = null;
    let interactive = false;
    let magnet: HTMLElement | null = null;

    const show = (v: boolean) => {
      if (v === visible) return;
      visible = v;
      gsap.to(dot, { opacity: v ? 1 : 0, duration: 0.2, ease: 'none' });
      if (!v) gsap.to(tag, { opacity: 0, duration: 0.15, ease: 'none' });
    };

    const setState = (nextLabel: string | null, nextInteractive: boolean) => {
      if (nextLabel === label && nextInteractive === interactive) return;
      label = nextLabel;
      interactive = nextInteractive;
      if (label) {
        text.textContent = label;
        gsap.to(dot, { scale: 0.4, duration: 0.25 });
        gsap.fromTo(tag, { scale: 0.7 }, { scale: 1, opacity: 1, duration: 0.35, overwrite: 'auto' });
      } else {
        gsap.to(tag, { opacity: 0, scale: 0.8, duration: 0.18, overwrite: 'auto' });
        gsap.to(dot, { scale: interactive ? 2.6 : 1, duration: 0.3 });
      }
    };

    const release = (el: HTMLElement | null) => {
      if (!el) return;
      gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.5)' });
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const mx = e.clientX;
      const my = e.clientY;
      dx(mx);
      dy(my);
      tx(mx + 18);
      ty(my + 20);
      show(true);
      if (magnet && !reduce) {
        const r = magnet.getBoundingClientRect();
        const ox = mx - (r.left + r.width / 2);
        const oy = my - (r.top + r.height / 2);
        gsap.to(magnet, { x: ox * 0.28, y: oy * 0.32, duration: 0.35, ease: 'power3.out' });
      }
    };

    const onOver = (e: PointerEvent) => {
      const t = e.target;
      if (!(t instanceof Element)) return;
      if (t.tagName === 'IFRAME') {
        show(false);
        return;
      }
      const labelled = t.closest<HTMLElement>('[data-cursor]');
      const clickable = t.closest<HTMLElement>('a, button, [role="button"], label, summary');
      const nextMagnet = t.closest<HTMLElement>('[data-magnetic]');
      if (nextMagnet !== magnet) {
        release(magnet);
        magnet = nextMagnet;
      }
      const disabled = clickable instanceof HTMLButtonElement && clickable.disabled;
      setState(labelled?.dataset.cursor || null, !!clickable && !disabled);
    };

    const onDown = () => gsap.to(dot, { scale: label ? 0.3 : interactive ? 2 : 0.7, duration: 0.12 });
    const onUp = () => gsap.to(dot, { scale: label ? 0.4 : interactive ? 2.6 : 1, duration: 0.25 });
    const onLeave = () => show(false);

    // follow modal dialogs into the top layer
    const onDialog = (e: Event) => {
      const host = (e as CustomEvent<HTMLElement | null>).detail ?? document.body;
      host.append(dot, tag);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerover', onOver, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    html.addEventListener('pointerleave', onLeave);
    window.addEventListener('blur', onLeave);
    window.addEventListener('flst:cursor-host', onDialog);

    return () => {
      html.classList.remove('has-cursor');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerover', onOver);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      html.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('blur', onLeave);
      window.removeEventListener('flst:cursor-host', onDialog);
      dot.remove();
      tag.remove();
    };
  }, []);

  return null;
}
