import { useReducedMotion } from 'framer-motion';

/**
 * Escritorio (ratón y pantalla ancha) sin «reducir movimiento»: aquí corren el
 * scroll suave y las animaciones ambientales. «Reducir movimiento» se respeta
 * en todos los dispositivos.
 */
export const DESKTOP_MOTION_QUERY =
  '(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

export function isDesktopMotion() {
  return typeof window !== 'undefined' && window.matchMedia(DESKTOP_MOTION_QUERY).matches;
}

/** true si el usuario pidió reducir el movimiento. */
export function useReduceMotion() {
  return Boolean(useReducedMotion());
}
