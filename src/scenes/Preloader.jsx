import { useRef, useState } from 'react';
import { gsap, useGSAP } from '../lib/gsap';

const KEY = 'tc-preloader-seen';
export const preloaderSeen = () => {
  try {
    return sessionStorage.getItem(KEY) === '1' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return true;
  }
};

/** Entrada corta (≈1,4 s), solo en la primera visita de la sesión. */
export default function Preloader({ onDone } = {}) {
  const [show] = useState(() => !preloaderSeen());
  const ref = useRef(null);

  useGSAP(
    () => {
      if (!show) {
        onDone?.();
        return;
      }
      const count = { v: 0 };
      const num = ref.current.querySelector('.pre__num');
      gsap
        .timeline({
          onComplete: () => {
            try {
              sessionStorage.setItem(KEY, '1');
            } catch {
              /* sin almacenamiento: se mostrará de nuevo */
            }
            ref.current?.remove();
          },
        })
        .from('.pre__logo', { autoAlpha: 0, scale: 0.85, duration: 0.6 })
        .to(count, { v: 100, duration: 0.8, ease: 'power2.inOut', onUpdate: () => (num.textContent = Math.round(count.v)) }, 0.1)
        .add(() => onDone?.())
        .to(ref.current, { yPercent: -100, duration: 0.7, ease: 'expo.inOut' }, '+=0.05');
    },
    { scope: ref },
  );

  if (!show) return null;
  return (
    <div className="pre" ref={ref} aria-hidden="true">
      <img className="pre__logo" src={`${import.meta.env.BASE_URL}brand/tucargo-logo-256.webp`} alt="" width="128" height="128" />
      <span className="pre__count">
        <span className="pre__num">0</span>%
      </span>
    </div>
  );
}
