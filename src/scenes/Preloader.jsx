import { useRef, useState } from 'react';
import { gsap, useGSAP } from '../lib/gsap';
import { markIntroDone, motionReady } from './intro';

const KEY = 'tc-preloader-seen';
export const preloaderSeen = () => {
  try {
    return sessionStorage.getItem(KEY) === '1' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return true;
  }
};

/**
 * Entrada (≈2,8 s, solo la primera visita de la sesión): el logo se revela con
 * un disco que crece mientras el anillo marca el progreso, el nombre sube en
 * letras gigantes y al final el logo vuela hasta su sitio en el header mientras
 * la cortina se abre por la mitad.
 */
export default function Preloader({ onDone } = {}) {
  const [show] = useState(() => !preloaderSeen());
  const ref = useRef(null);

  useGSAP(
    () => {
      if (!show) {
        onDone?.();
        setTimeout(markIntroDone, 1200);
        return;
      }
      const root = ref.current;
      const count = { v: 0 };
      const num = root.querySelector('.pre__num');
      const mark = root.querySelector('.pre__mark');
      const target = document.querySelector('.header__logo img');
      if (target) gsap.set(target, { autoAlpha: 0 });

      const finish = () => {
        try {
          sessionStorage.setItem(KEY, '1');
        } catch {
          /* sin almacenamiento: se mostrará de nuevo */
        }
        if (target) gsap.set(target, { autoAlpha: 1 });
        root.remove();
        markIntroDone();
      };

      // Vuelo del logo hasta el header (FLIP medido al momento de salir)
      const fly = () => {
        if (!target) return gsap.to(mark, { autoAlpha: 0, scale: 0.6, duration: 0.6 });
        const a = mark.getBoundingClientRect();
        const b = target.getBoundingClientRect();
        return gsap.to(mark, {
          x: b.left + b.width / 2 - (a.left + a.width / 2),
          y: b.top + b.height / 2 - (a.top + a.height / 2),
          scale: b.width / a.width,
          duration: 1,
          ease: 'expo.inOut',
        });
      };

      gsap.set('.pre__ring', { strokeDasharray: 1, strokeDashoffset: 1 });
      const tl = gsap
        .timeline({ paused: true, onComplete: finish })
        .from('.pre__char', { yPercent: 110, duration: 1, stagger: 0.05, ease: 'expo.out' }, 0)
        .to('.pre__ring', { strokeDashoffset: 0, duration: 1.7, ease: 'power2.inOut' }, 0)
        .to(count, { v: 100, duration: 1.7, ease: 'power2.inOut', onUpdate: () => (num.textContent = Math.round(count.v)) }, 0)
        .fromTo('.pre__disc', { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 1.1, ease: 'expo.out' }, 0.15)
        .fromTo('.pre__logo', { scale: 1.5 }, { scale: 1, duration: 1.4, ease: 'expo.out' }, 0.15)
        .from('.pre__cap, .pre__count', { autoAlpha: 0, y: 16, duration: 0.6, stagger: 0.1 }, 0.4)
        .to('.pre__char', { yPercent: -110, duration: 0.6, stagger: 0.03, ease: 'expo.in' }, 1.75)
        .to('.pre__ring, .pre__cap, .pre__count', { autoAlpha: 0, duration: 0.3 }, 1.8)
        .add(() => onDone?.(), 1.95)
        .add(() => fly(), 2.0)
        .to('.pre__half--top', { yPercent: -100, duration: 1, ease: 'expo.inOut' }, 2.0)
        .to('.pre__half--bot', { yPercent: 100, duration: 1, ease: 'expo.inOut' }, 2.0)
        .to({}, { duration: 0.05 }, 3.0);
      // Arranca cuando las animaciones de scroll ya están medidas (sin tirones a mitad)
      let started = false;
      const go = () => {
        if (started) return;
        started = true;
        requestAnimationFrame(() => tl.play());
      };
      motionReady.then(go);
      const t = setTimeout(go, 1500);
      return () => clearTimeout(t);
    },
    { scope: ref },
  );

  if (!show) return null;
  return (
    <div className="pre" ref={ref} aria-hidden="true">
      <div className="pre__half pre__half--top" />
      <div className="pre__half pre__half--bot" />
      <p className="pre__word">
        {'TUCARGO'.split('').map((c, i) => (
          <span className="pre__char" key={i}>
            {c}
          </span>
        ))}
      </p>
      <div className="pre__mark">
        <div className="pre__disc">
          <img className="pre__logo" src={`${import.meta.env.BASE_URL}brand/tucargo-logo-512.webp`} alt="" width="256" height="256" />
        </div>
        <svg className="pre__ringsvg" viewBox="0 0 100 100">
          <circle className="pre__track" cx="50" cy="50" r="49" />
          <circle className="pre__ring" cx="50" cy="50" r="49" pathLength="1" />
        </svg>
      </div>
      <p className="pre__cap">Düsseldorf → Venezuela</p>
      <span className="pre__count">
        <span className="pre__num">0</span>
        <small>%</small>
      </span>
    </div>
  );
}
