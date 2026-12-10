'use client';

import { useEffect, useRef, useState } from 'react';
import { LATEST } from '@/lib/releases';
import { EASE, gsap, prefersReducedMotion } from '@/lib/gsap';
import { useMotion } from '@/components/motion/MotionProvider';
import s from './Nav.module.css';

const LINKS = [
  { href: '#destaque', label: LATEST.title, fresh: true },
  { href: '#arquivo', label: 'arquivo' },
  { href: '#sobre', label: 'sobre' },
  { href: '#ouvir', label: 'ouvir' },
];

export function Nav() {
  const { scrollTo, lock, unlock } = useMotion();
  const [open, setOpen] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const go = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    const target = href === '#inicio' ? 0 : href;
    if (open) {
      setOpen(false);
      // let the sheet leave before travelling
      window.setTimeout(() => scrollTo(target), 260);
    } else {
      scrollTo(target);
    }
    history.replaceState(null, '', href === '#inicio' ? location.pathname : href);
  };

  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;
    const reduce = prefersReducedMotion();
    if (open) {
      lock();
      gsap.set(sheet, { display: 'grid' });
      gsap.fromTo(
        sheet,
        { clipPath: reduce ? 'inset(0 0 0% 0)' : 'inset(0 0 100% 0)', opacity: reduce ? 0 : 1 },
        { clipPath: 'inset(0 0 0% 0)', opacity: 1, duration: reduce ? 0.2 : 0.55, ease: EASE.drawer },
      );
      const first = sheet.querySelector<HTMLElement>('a');
      first?.focus({ preventScroll: true });
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') setOpen(false);
      };
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    } else if (sheet.style.display === 'grid') {
      unlock();
      gsap.to(sheet, {
        clipPath: reduce ? 'inset(0 0 0% 0)' : 'inset(0 0 100% 0)',
        opacity: reduce ? 0 : 1,
        duration: 0.32,
        ease: EASE.inOut,
        onComplete: () => {
          gsap.set(sheet, { display: 'none' });
        },
      });
      toggleRef.current?.focus({ preventScroll: true });
    }
  }, [open, lock, unlock]);

  return (
    <>
      <header className={s.nav}>
        <a href="#inicio" className={s.logo} id="nav-logo" onClick={(e) => go(e, '#inicio')} aria-label="FLST, voltar ao início">
          <span className="wordmark worn" aria-hidden="true">
            flst.
          </span>
        </a>
        <nav aria-label="principal" className={s.links}>
          <ul>
            {LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} onClick={(e) => go(e, l.href)} className={s.link}>
                  <span className={s.paren} aria-hidden="true">
                    (
                  </span>
                  <span className={s.word}>
                    {l.label}
                    {l.fresh && <span className={s.fresh} aria-label="novo" />}
                  </span>
                  <span className={s.paren} aria-hidden="true">
                    )
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <button
          ref={toggleRef}
          type="button"
          className={s.toggle}
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? '(fechar)' : '(menu)'}
        </button>
      </header>

      <div ref={sheetRef} id="menu" className={s.sheet} aria-hidden={!open} inert={!open}>
        <nav aria-label="menu">
          <ul>
            {LINKS.map((l) => (
              <li key={l.href} className={s.sheetItem}>
                <a href={l.href} onClick={(e) => go(e, l.href)}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <p className={`label ${s.sheetFoot}`}>
          novo single: {LATEST.title}
        </p>
      </div>
    </>
  );
}
