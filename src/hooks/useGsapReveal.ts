import { useEffect, type RefObject } from 'react';
import gsap from 'gsap';

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Staggers 3D entrance of matching child elements inside a container using GSAP.
 * Falls back cleanly to static visible state when prefers-reduced-motion is enabled.
 */
export function useGsapStagger(
  containerRef: RefObject<HTMLElement | null>,
  selector: string,
  dependencyKey: string | number = ''
) {
  useEffect(() => {
    const container = containerRef.current;
    if (!container || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const targets = gsap.utils.toArray<HTMLElement>(selector);
      if (targets.length === 0) return;

      gsap.fromTo(
        targets,
        {
          opacity: 0,
          y: 16,
          rotateX: 8,
          scale: 0.985,
          transformPerspective: 900,
          transformOrigin: 'center top',
        },
        {
          opacity: 1,
          y: 0,
          rotateX: 0,
          scale: 1,
          duration: 0.48,
          stagger: { amount: Math.min(0.45, targets.length * 0.028), from: 'start' },
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    }, container);

    return () => ctx.revert();
  }, [containerRef, selector, dependencyKey]);
}

/**
 * Subtle spring entrance for any tool workspace panel.
 */
export function useGsapPanelEnter(
  ref: RefObject<HTMLElement | null>,
  key: string | number = ''
) {
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 12, scale: 0.992 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.36,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        }
      );
    }, el);

    return () => ctx.revert();
  }, [ref, key]);
}

/**
 * Pointer-driven subtle 3D tilt helper for interactive cards/thumbnails.
 */
export function attachCardTilt(el: HTMLElement | null, strength = 7) {
  if (!el || prefersReducedMotion()) return () => {};

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    gsap.to(el, {
      rotateY: px * strength,
      rotateX: -py * strength,
      transformPerspective: 750,
      duration: 0.25,
      ease: 'power2.out',
    });
  };

  const onLeave = () => {
    gsap.to(el, {
      rotateX: 0,
      rotateY: 0,
      duration: 0.45,
      ease: 'elastic.out(1, 0.55)',
    });
  };

  el.addEventListener('pointermove', onMove);
  el.addEventListener('pointerleave', onLeave);
  return () => {
    el.removeEventListener('pointermove', onMove);
    el.removeEventListener('pointerleave', onLeave);
  };
}
