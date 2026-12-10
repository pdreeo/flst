'use client';

import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import s from './SlideToListen.module.css';

/**
 * After the lock screen on the cover of saudade. — drag the knob across to open Spotify.
 * The whole pill is a real link: a click, a tap or Enter opens Spotify, so nobody needs the gesture.
 */
export function SlideToListen({ href, label }: { href: string; label: string }) {
  const trackRef = useRef<HTMLAnchorElement>(null);
  const knobRef = useRef<HTMLSpanElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const track = trackRef.current!;
    const knob = knobRef.current!;
    const text = textRef.current!;
    const reduce = prefersReducedMotion();
    let max = 0;
    let startX = 0;
    let x = 0;
    let dragging = false;
    let moved = false;
    let opening = false;
    let pointerId = -1;

    const measure = () => {
      max = track.clientWidth - knob.offsetWidth - 8;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track);

    const setX = (v: number) => {
      x = gsap.utils.clamp(0, max, v);
      gsap.set(knob, { x });
      gsap.set(text, { opacity: 1 - (x / max) * 1.6 });
    };

    // the knob runs to the end and comes back; the link itself has already opened
    const slideHome = () => {
      gsap.killTweensOf([knob, text]);
      gsap.to(knob, { x: max, duration: reduce ? 0 : 0.25, ease: 'power3.out' });
      gsap.to(text, { opacity: 0, duration: 0.15 });
      gsap.to(knob, {
        x: 0,
        duration: 0.6,
        delay: 1,
        ease: 'power3.inOut',
        onComplete: () => {
          x = 0;
        },
      });
      gsap.to(text, { opacity: 1, duration: 0.4, delay: 1.3 });
    };

    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      dragging = true;
      moved = false;
      pointerId = e.pointerId;
      startX = e.clientX - x;
      knob.setPointerCapture(e.pointerId);
      gsap.killTweensOf([knob, text]);
    };
    const move = (e: PointerEvent) => {
      if (!dragging || e.pointerId !== pointerId) return;
      const next = e.clientX - startX;
      if (Math.abs(next - x) > 3) moved = true;
      setX(next);
    };
    const up = (e: PointerEvent) => {
      if (!dragging || e.pointerId !== pointerId) return;
      dragging = false;
      if (!moved) return; // a plain press falls through to the link's own click
      if (x > max * 0.7) {
        // still inside the gesture, so no browser treats it as a pop-up
        opening = true;
        track.click();
        opening = false;
        moved = true; // swallow the click the browser fires right after this drag
      } else {
        gsap.to(knob, {
          x: 0,
          duration: reduce ? 0 : 0.5,
          ease: 'elastic.out(1, 0.6)',
          onUpdate: () => {
            x = Number(gsap.getProperty(knob, 'x'));
          },
        });
        gsap.to(text, { opacity: 1, duration: 0.3 });
      }
    };
    const click = (e: MouseEvent) => {
      // the click a browser fires after a drag: the drag already decided
      if (opening) {
        slideHome();
        return;
      }
      if (moved) {
        e.preventDefault();
        moved = false;
        return;
      }
      slideHome();
    };

    knob.addEventListener('pointerdown', down);
    knob.addEventListener('pointermove', move);
    knob.addEventListener('pointerup', up);
    knob.addEventListener('pointercancel', up);
    track.addEventListener('click', click);
    // a fresh press anywhere on the pill starts clean, even if no click followed the last drag
    const fresh = () => {
      if (!dragging) moved = false;
    };
    track.addEventListener('pointerdown', fresh, true);

    // the glint runs while the control is on screen, three passes, then rests; hover runs it again
    let shine: gsap.core.Tween | null = null;
    const runShine = () => {
      if (reduce) return;
      shine?.kill();
      shine = gsap.fromTo(
        text,
        { '--shine': '-30%' },
        { '--shine': '130%', duration: 2.2, ease: 'none', repeat: 2, repeatDelay: 0.4 },
      );
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) runShine();
        else shine?.pause();
      },
      { threshold: 0.6 },
    );
    io.observe(track);
    track.addEventListener('pointerenter', runShine);

    return () => {
      ro.disconnect();
      io.disconnect();
      shine?.kill();
      knob.removeEventListener('pointerdown', down);
      knob.removeEventListener('pointermove', move);
      knob.removeEventListener('pointerup', up);
      knob.removeEventListener('pointercancel', up);
      track.removeEventListener('click', click);
      track.removeEventListener('pointerdown', fresh, true);
      track.removeEventListener('pointerenter', runShine);
    };
  }, [href]);

  return (
    <a
      ref={trackRef}
      className={s.track}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${label} (abre em nova aba)`}
      data-cursor="ouvir"
      draggable={false}
    >
      <span ref={knobRef} className={s.knob} aria-hidden="true">
        <svg viewBox="0 0 24 24" className={s.arrow}>
          <path d="M5 12h12M12 6l6 6-6 6" />
        </svg>
      </span>
      <span ref={textRef} className={s.text} aria-hidden="true">
        {label}
      </span>
    </a>
  );
}
