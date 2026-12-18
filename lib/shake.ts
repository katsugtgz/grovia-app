import { isReducedMotion } from '@/lib/motion';

/**
 * Lightweight, zero-dependency compositor shake using the Web Animations API.
 * Respects prefers-reduced-motion and keeps public routes free of heavy animation bundles.
 */
export function shakeElement(el: HTMLElement | null): void {
  if (!el || isReducedMotion() || typeof el.animate !== 'function') return;
  el.animate(
    [
      { transform: 'translateX(0)' },
      { transform: 'translateX(-6px)' },
      { transform: 'translateX(6px)' },
      { transform: 'translateX(-3px)' },
      { transform: 'translateX(3px)' },
      { transform: 'translateX(0)' },
    ],
    {
      duration: 320,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    }
  );
}
