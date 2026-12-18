import { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from '../../lib/gsap';
import { boxState } from './boxState';
import { introDone, whenIdle } from '../intro';

/**
 * Un único canvas fijo: la caja vuela hasta el marcador [data-box-anchor] de la
 * escena visible. Se carga después del primer pintado; sin WebGL o con
 * «reducir movimiento» se queda la imagen fija dentro de cada marcador.
 */
const canUse3D = () => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return false;
    // Render por software (sin GPU): se queda la imagen fija para no bloquear el hilo principal
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
    return !/swiftshader|llvmpipe|software|basic render/i.test(name);
  } catch {
    return false;
  }
};

export default function Box3D() {
  const ref = useRef(null);

  useEffect(() => {
    if (!canUse3D()) return undefined;
    let stage = null;
    let alive = true;
    let tick = null;
    let onResize = null;
    let onMove = null;

    const start = async () => {
      const { createBoxStage } = await import('./createBox');
      if (!alive) return;
      const canvas = ref.current;
      const coarse = matchMedia('(pointer: coarse)').matches;
      const lowEnd = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
      stage = createBoxStage(canvas, { quality: coarse || lowEnd ? 'low' : 'high', state: boxState });
      await stage.warm();
      if (!alive) return;

      let vw = innerWidth;
      let vh = innerHeight;
      let last = '';
      onResize = () => {
        vw = innerWidth;
        vh = innerHeight;
        stage.setSize(vw, vh, Math.min(devicePixelRatio || 1, coarse ? 1.5 : 2));
        last = '';
      };
      onResize();
      addEventListener('resize', onResize);

      // Inclinación suave siguiendo el ratón (solo escritorio)
      const tilt = { x: 0, y: 0 };
      if (!coarse) {
        onMove = (e) => {
          tilt.x = (e.clientY / vh - 0.5) * 0.25;
          tilt.y = (e.clientX / vw - 0.5) * 0.45;
        };
        addEventListener('pointermove', onMove, { passive: true });
      }

      const cur = { x: vw * 0.75, y: vh * 0.55, s: 0 };
      let first = true; // el primer fotograma se coloca ya en su sitio (sin crecer desde cero)
      const t0 = performance.now();
      tick = () => {
        // Marcador más cercano al centro de la pantalla entre los visibles
        let best = null;
        let bestD = Infinity;
        document.querySelectorAll('[data-box-anchor]').forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw || r.width < 8) return;
          const d = Math.hypot(r.left + r.width / 2 - vw / 2, r.top + r.height / 2 - vh / 2);
          if (d < bestD) {
            bestD = d;
            best = r;
          }
        });
        const tx = best ? best.left + best.width / 2 : cur.x;
        const ty = best ? best.top + best.height / 2 : cur.y;
        const ts = best ? Math.min(best.width, best.height) : 0;
        const k = first && best ? 1 : 0.14;
        cur.x += (tx - cur.x) * k;
        cur.y += (ty - cur.y) * k;
        cur.s += (ts - cur.s) * k;
        boxState.tiltX += (tilt.x - boxState.tiltX) * 0.06;
        boxState.tiltY += (tilt.y - boxState.tiltY) * 0.06;
        const bob = Math.sin((performance.now() - t0) / 900) * Math.min(cur.s, 400) * 0.012;

        const y = cur.y + bob + boxState.lift + boxState.drop;
        const sig = [cur.x, y, cur.s, boxState.rotX, boxState.spin, boxState.turn, boxState.turn3, boxState.travel, boxState.open, boxState.open3, boxState.tiltX, boxState.tiltY]
          .map((n) => n.toFixed(3))
          .join();
        if (sig === last) return;
        last = sig;
        canvas.style.visibility = cur.s < 2 ? 'hidden' : 'visible';
        if (cur.s < 2) return;
        stage.place(cur.x, y, cur.s, vw, vh);
        stage.render();
        if (first) {
          first = false;
          // fundido cruzado con la foto ya con la caja pintada en su sitio
          requestAnimationFrame(() => document.documentElement.classList.add('box-live'));
        }
      };
      gsap.ticker.add(tick);
      ScrollTrigger.refresh();
    };

    // La caja 3D se carga cuando termina la intro: mientras tanto se ve la foto fija
    introDone.then(() => whenIdle(() => alive && start()));

    return () => {
      alive = false;
      if (tick) gsap.ticker.remove(tick);
      if (onResize) removeEventListener('resize', onResize);
      if (onMove) removeEventListener('pointermove', onMove);
      document.documentElement.classList.remove('box-live');
      stage?.dispose();
    };
  }, []);

  return <canvas ref={ref} className="box3d" aria-hidden="true" />;
}
