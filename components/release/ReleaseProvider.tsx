'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { bySlug } from '@/lib/releases';
import { ReleaseDialog } from './ReleaseDialog';

type ReleaseApi = {
  open: (slug: string, origin?: HTMLElement | null) => void;
};

const ReleaseContext = createContext<ReleaseApi | null>(null);

export function useRelease() {
  const ctx = useContext(ReleaseContext);
  if (!ctx) throw new Error('useRelease outside ReleaseProvider');
  return ctx;
}

export function ReleaseProvider({ children }: { children: React.ReactNode }) {
  const [slug, setSlug] = useState<string | null>(null);
  const originRef = useRef<HTMLElement | null>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const open = useCallback((next: string, origin?: HTMLElement | null) => {
    if (!bySlug(next)) return;
    originRef.current = origin ?? null;
    returnFocusRef.current = (document.activeElement as HTMLElement) ?? null;
    setSlug(next);
    history.replaceState(null, '', `#${next}`);
  }, []);

  const close = useCallback(() => {
    setSlug(null);
    history.replaceState(null, '', location.pathname + location.search);
    const back = returnFocusRef.current;
    if (back && document.contains(back)) back.focus({ preventScroll: true });
  }, []);

  const navigate = useCallback((next: string) => {
    originRef.current = null;
    setSlug(next);
    history.replaceState(null, '', `#${next}`);
  }, []);

  // deep link: /#mood opens that release
  useEffect(() => {
    const fromHash = () => {
      const h = decodeURIComponent(location.hash.slice(1));
      if (h && bySlug(h)) setSlug(h);
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
  }, []);

  const api = useMemo(() => ({ open }), [open]);

  return (
    <ReleaseContext.Provider value={api}>
      {children}
      <ReleaseDialog slug={slug} originRef={originRef} onClose={close} onNavigate={navigate} />
    </ReleaseContext.Provider>
  );
}
