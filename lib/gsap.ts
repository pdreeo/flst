'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { CustomEase } from 'gsap/CustomEase';

let registered = false;

/**
 * Motion tokens. Same curves as the CSS custom properties in globals.css,
 * so CSS transitions and GSAP timelines feel like one system.
 */
export const EASE = {
  /** entrances, reveals, anything arriving */
  out: 'flst.out',
  /** on-screen movement and morphs */
  inOut: 'flst.inOut',
  /** sheets and the release panel */
  drawer: 'flst.drawer',
} as const;

export function registerGsap() {
  if (registered || typeof window === 'undefined') return gsap;
  gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);
  CustomEase.create(EASE.out, '0.23,1,0.32,1');
  CustomEase.create(EASE.inOut, '0.77,0,0.175,1');
  CustomEase.create(EASE.drawer, '0.32,0.72,0,1');
  gsap.defaults({ ease: EASE.out, duration: 0.6 });
  ScrollTrigger.config({ ignoreMobileResize: true });
  registered = true;
  return gsap;
}

export function prefersReducedMotion() {
  if (typeof window === 'undefined') return false;
  // The full choreography plays by default: Windows' "animation effects" switch also turns on
  // prefers-reduced-motion, which hid the opening and the smooth scroll from most PC visitors.
  // ?motion=reduced gives the calm version (static layout, no opening, native scroll).
  return document.documentElement.dataset.motion === 'reduced';
}

export function finePointer() {
  return typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

export { gsap, ScrollTrigger, SplitText };

// register as soon as the module loads in the browser, before any component effect runs
if (typeof window !== 'undefined') registerGsap();
