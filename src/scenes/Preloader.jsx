import { useRef, useState } from 'react';
import { gsap, useGSAP } from '../lib/gsap';
import { markCurtainOpen, markIntroDone, motionReady } from './intro';
import { origin, destinations } from '../data/destinations';
import { distanceKm } from '../components/Globe/globeMath';
import { formatInt } from '../utils/format';

const caracas = destinations.find((d) => d.id === 'caracas');
const KM = Math.round(distanceKm(origin.coords, caracas.coords));
const coord = ([lng, lat]) =>
  `${Math.abs(lat).toFixed(2)}° ${lat >= 0 ? 'N' : 'S'} · ${Math.abs(lng).toFixed(2)}° ${lng >= 0 ? 'E' : 'W'}`;
const tc = (t) => {
  const f = Math.floor((t % 1) * 24);
  const sec = Math.floor(t);
  return `00:00:${String(sec).padStart(2, '0')}:${String(f).padStart(2, '0')}`;
};

const KEY = 'tc-preloader-seen';
export const preloaderSeen = () => {
  try {
    return sessionStorage.getItem(KEY) === '1' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return true;
  }
};

/**
 * Apertura de película (≈5,5 s, solo la primera visita de la sesión):
 * créditos que entran por máscara (una caja · los km · en buenas manos), un
 * código de tiempo de cámara, la ruta Düsseldorf → Caracas dibujándose con
 * las coordenadas transformándose, y al final el logo: el telón se abre por
 * la mitad y el logo vuela a su sitio en el header. Un toque la acelera.
 */
export default function Preloader({ onDone } = {}) {
  const [show] = useState(() => !preloaderSeen());
  const ref = useRef(null);

  useGSAP(
    () => {
      if (!show) {
        onDone?.();
        markCurtainOpen();
        setTimeout(markIntroDone, 1200);
        return;
      }
      const root = ref.current;
      const q = gsap.utils.selector(root);
      const mark = q('.pre__mark')[0];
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

      // Datos vivos: código de tiempo, coordenadas que viajan y km
      const clock = q('.pre__tc')[0];
      const geo = q('.pre__geo-v')[0];
      const kmEl = q('.pre__km-n')[0];
      const trip = { p: 0 };
      const km = { v: 0 };
      const [lng0, lat0] = origin.coords;
      const [lng1, lat1] = caracas.coords;
      const t0 = performance.now();
      const tick = () => (clock.textContent = tc((performance.now() - t0) / 1000));
      gsap.ticker.add(tick);

      gsap.set(q('.pre__route-line'), { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.set(q('.pre__ring'), { strokeDasharray: 1, strokeDashoffset: 1 });

      // Cada crédito tiene su tiempo: entra, se sostiene y sale antes del siguiente
      const credit = (sel, at, out) => {
        tl.fromTo(q(`${sel} .pre__in`), { yPercent: 150 }, { yPercent: 0, duration: 0.5, ease: 'expo.out' }, at).to(
          q(`${sel} .pre__in`),
          { yPercent: -150, duration: 0.35, ease: 'expo.in' },
          out,
        );
      };

      const tl = gsap.timeline({
        paused: true,
        onComplete: () => {
          gsap.ticker.remove(tick);
          finish();
        },
      });
      // Marco de cámara
      tl.from(q('.pre__corner'), { autoAlpha: 0, scale: 1.4, duration: 0.6, stagger: 0.05, ease: 'expo.out' }, 0)
        .from(q('.pre__hud > *'), { autoAlpha: 0, y: 12, duration: 0.5, stagger: 0.08 }, 0.1)
        // La ruta se dibuja y las coordenadas viajan de Düsseldorf a Caracas
        .to(q('.pre__route-line'), { strokeDashoffset: 0, duration: 4.1, ease: 'power2.inOut' }, 0.2)
        .to(trip, {
          p: 1,
          duration: 4.1,
          ease: 'power2.inOut',
          onUpdate: () => {
            const lat = lat0 + (lat1 - lat0) * trip.p;
            const lng = lng0 + (lng1 - lng0) * trip.p;
            geo.textContent = coord([lng, lat]);
          },
        }, 0.2)
        .fromTo(q('.pre__rail'), { xPercent: 0 }, { xPercent: 100, duration: 4.1, ease: 'power2.inOut' }, 0.2);
      // Créditos
      credit('.pre__c1', 0.15, 0.8);
      credit('.pre__c2', 1.05, 1.7);
      tl.to(km, { v: KM, duration: 0.7, ease: 'power3.out', onUpdate: () => (kmEl.textContent = formatInt(Math.round(km.v))) }, 1.95);
      credit('.pre__c3', 1.95, 2.7);
      credit('.pre__c4', 2.95, 3.6);
      // El logo y el telón
      tl.fromTo(q('.pre__disc'), { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.9, ease: 'expo.out' }, 3.95)
        .fromTo(q('.pre__logo'), { scale: 1.5 }, { scale: 1, duration: 1.2, ease: 'expo.out' }, 3.95)
        .to(q('.pre__ring'), { strokeDashoffset: 0, duration: 0.7, ease: 'power2.inOut' }, 4.0)
        .to(q('.pre__hud, .pre__route, .pre__corner, .pre__ring'), { autoAlpha: 0, duration: 0.35 }, 4.6)
        .add(() => {
          onDone?.();
          markCurtainOpen();
        }, 4.7)
        .add(() => fly(), 4.7)
        .to(q('.pre__half--top'), { yPercent: -100, duration: 1, ease: 'expo.inOut' }, 4.7)
        .to(q('.pre__half--bot'), { yPercent: 100, duration: 1, ease: 'expo.inOut' }, 4.7)
        .to({}, { duration: 0.05 }, 5.7);

      // Un toque acelera la apertura
      const skip = () => tl.timeScale(3.5);
      root.addEventListener('pointerdown', skip, { once: true });

      // Arranca cuando las animaciones de scroll ya están medidas (sin tirones a mitad)
      let started = false;
      const go = () => {
        if (started) return;
        started = true;
        requestAnimationFrame(() => tl.play());
      };
      motionReady.then(go);
      const t = setTimeout(go, 1500);
      return () => {
        clearTimeout(t);
        gsap.ticker.remove(tick);
        root.removeEventListener('pointerdown', skip);
      };
    },
    { scope: ref },
  );

  if (!show) return null;
  return (
    <div className="pre" ref={ref} aria-hidden="true">
      <div className="pre__half pre__half--top" />
      <div className="pre__half pre__half--bot" />

      <span className="pre__corner pre__corner--tl" />
      <span className="pre__corner pre__corner--tr" />
      <span className="pre__corner pre__corner--bl" />
      <span className="pre__corner pre__corner--br" />

      <div className="pre__hud pre__hud--top">
        <span>
          <i className="pre__rec" /> Tucargo · Düsseldorf
        </span>
        <span className="pre__tc">00:00:00:00</span>
      </div>

      <div className="pre__credits">
        <p className="pre__credit pre__c1">
          <span className="pre__in">Tucargo presenta</span>
        </p>
        <p className="pre__credit pre__c2 pre__credit--big">
          <span className="pre__in">Una caja.</span>
        </p>
        <p className="pre__credit pre__c3 pre__credit--big">
          <span className="pre__in">
            ≈ <span className="pre__km-n">0</span> km.
          </span>
        </p>
        <p className="pre__credit pre__c4 pre__credit--big">
          <span className="pre__in">
            <em>en buenas manos.</em>
          </span>
        </p>
        <div className="pre__mark">
          <div className="pre__disc">
            <img className="pre__logo" src={`${import.meta.env.BASE_URL}brand/tucargo-logo-512.webp`} alt="" width="256" height="256" />
          </div>
          <svg className="pre__ringsvg" viewBox="0 0 100 100">
            <circle className="pre__ring" cx="50" cy="50" r="49" pathLength="1" />
          </svg>
        </div>
      </div>

      <div className="pre__route">
        <svg viewBox="0 0 100 10" preserveAspectRatio="none">
          <path className="pre__route-base" d="M0 5 H100" />
          <path className="pre__route-line" pathLength="1" d="M0 5 H100" />
        </svg>
        <span className="pre__rail">
          <span className="pre__dot" />
        </span>
      </div>
      <div className="pre__hud pre__hud--bottom">
        <span>{origin.label}</span>
        <span className="pre__geo">
          <span className="pre__geo-v">{coord(origin.coords)}</span>
        </span>
        <span>{caracas.label}</span>
      </div>
    </div>
  );
}
