/** Registro único de GSAP y sus plugins (gratuitos, también para uso comercial). */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
// En móvil la barra del navegador cambia la altura al hacer scroll: no recalcular por eso
ScrollTrigger.config({ ignoreMobileResize: true });
gsap.defaults({ ease: 'power3.out', duration: 1 });

/** Condiciones de gsap.matchMedia(): escritorio, móvil y «reducir movimiento». */
export const MQ = {
  // El sitio siempre es cinematográfico (también con «reducir movimiento»);
  // con esa preferencia solo se calman los efectos que se mueven solos (CSS)
  desktop: '(min-width: 768px)',
  mobile: '(max-width: 767px)',
  reduce: '(prefers-reduced-motion: reduce)',
};

export { gsap, ScrollTrigger, SplitText, useGSAP };
