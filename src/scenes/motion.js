/**
 * Coreografía de las escenas con GSAP + ScrollTrigger + SplitText.
 * gsap.matchMedia() separa escritorio, móvil y «reducir movimiento»
 * (en este último solo hay fundidos, sin pin ni scrub).
 */
import { gsap, ScrollTrigger, SplitText, MQ } from '../lib/gsap';
import { boxState } from './box/boxState';
import { formatInt } from '../utils/format';
import { curtainOpen } from './intro';

/** Títulos: palabras que suben desde una máscara. */
function splitHeadings(root, { hero }) {
  root.querySelectorAll('[data-split]').forEach((el) => {
    const isHero = el.dataset.split === 'hero';
    SplitText.create(el, {
      type: 'words,lines',
      mask: 'lines',
      linesClass: 'split-line',
      autoSplit: true,
      onSplit: (self) =>
        gsap.from(self.words, {
          yPercent: 110,
          duration: isHero ? 1.1 : 0.9,
          stagger: isHero ? 0.08 : 0.05,
          ease: 'expo.out',
          delay: isHero ? hero.delay : 0,
          scrollTrigger: isHero ? undefined : { trigger: el, start: 'top 85%', once: true },
        }),
    });
  });
}

function reveals(root, { y }) {
  gsap.utils.toArray('[data-reveal]', root).forEach((el) => {
    gsap.from(el, {
      autoAlpha: 0,
      y,
      duration: 0.9,
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    });
  });
}

function heroIntro(root, delay) {
  const arc = root.querySelector('.hero__arc');
  if (!arc) return;
  gsap.set(arc, { strokeDasharray: 1, strokeDashoffset: 1 });
  // El hero espera a que se abra el telón de la intro (también si se acelera con un toque)
  const tl = gsap
    .timeline({ paused: true, delay })
    // Título: cada línea sube desde su máscara (sin SplitText: el scroll mueve las líneas)
    .from(root.querySelectorAll('.hl__in'), { yPercent: 115, duration: 1.1, stagger: 0.12, ease: 'expo.out' }, 0)
    .to(arc, { strokeDashoffset: 0, duration: 2.2, ease: 'power2.inOut' }, 0.2)
    .from('.hero__node', { scale: 0, transformOrigin: '50% 50%', transformBox: 'fill-box', duration: 0.6, stagger: 1.6, ease: 'back.out(3)' }, 0.4)
    .from('.hero__mer', { autoAlpha: 0, duration: 1.6 }, 0.2)
    .from('.hero__meta > *', { autoAlpha: 0, y: 14, duration: 0.8, stagger: 0.12 }, 1)
    .add(() => gsap.set(arc, { strokeDasharray: '0.012 0.012', strokeDashoffset: 0 }));
  curtainOpen.then(() => tl.play());
}

/**
 * Entrada al sitio: el hero se fija, el título se abre en dos, la caja viene
 * al centro y crece hacia la cámara abriendo las solapas, y la pantalla se
 * llena del color del cartón: salimos en la escena de papel kraft.
 */
function heroScroll(root) {
  const hero = root.querySelector('.scene--hero');
  const q = gsap.utils.selector(hero);
  const anchor = q('.hero__box')[0];
  const iris = document.querySelector('.hero__iris');
  const toCenter = (axis) => () => {
    gsap.set(anchor, { x: 0, y: 0, scale: 1 });
    const r = anchor.getBoundingClientRect();
    return axis === 'x' ? innerWidth / 2 - (r.left + r.width / 2) : innerHeight / 2 - (r.top + r.height / 2);
  };
  gsap
    .timeline({
      scrollTrigger: { trigger: hero, start: 'top top', end: '+=150%', pin: true, scrub: 0.8, invalidateOnRefresh: true },
    })
    .to(q('.hero__copy > :not(h1), .hero__meta, .hero__hint'), { autoAlpha: 0, y: -30, duration: 0.25, stagger: 0.03 }, 0)
    .to(q('.hl--1'), { xPercent: -35, autoAlpha: 0, duration: 0.55, ease: 'power2.in' }, 0.05)
    .to(q('.hl--2'), { xPercent: 35, autoAlpha: 0, duration: 0.55, ease: 'power2.in' }, 0.05)
    .to(q('.hero__route'), { scale: 1.5, autoAlpha: 0, transformOrigin: '50% 50%', duration: 0.6 }, 0)
    .to(q('.aurora'), { scale: 1.35, duration: 1 }, 0)
    .to(anchor, { x: toCenter('x'), y: toCenter('y'), scale: 1.6, duration: 0.55, ease: 'power2.inOut' }, 0)
    .to(boxState, { spin: 1.4, rotX: 0.62, duration: 0.6, ease: 'power2.inOut' }, 0)
    .to(boxState, { open0: 1, duration: 0.3, ease: 'power2.out' }, 0.45)
    .to(anchor, { scale: 6, duration: 0.45, ease: 'power3.in' }, 0.55)
    .fromTo(iris, { scale: 0, autoAlpha: 1 }, { scale: 1, duration: 0.35, ease: 'power2.in', immediateRender: false }, 0.68)
    .set(boxState, { open0: 0 }, 1.03)
    // Ya dentro de la caja: el marcador del hero se retira y la caja pasa a la historia
    .set(anchor, { scale: 0.001 }, 1.03)
    // y el propio hero queda del color del cartón: el iris se disuelve sin costuras
    .set(q('.aurora, .hero__route'), { autoAlpha: 0 }, 1.03)
    .set(hero, { backgroundColor: '#ede3d1' }, 1.03);
  // Al llegar la escena kraft, el iris se disuelve en ella (creado después del pin del hero)
  gsap.fromTo(iris, { autoAlpha: 1 }, {
    autoAlpha: 0,
    ease: 'none',
    immediateRender: false,
    scrollTrigger: { trigger: '.scene--story', start: 'top bottom', end: 'top 35%', scrub: true },
  });
}

function storyPin(root) {
  const sec = root.querySelector('[data-pin="story"]');
  const beats = gsap.utils.toArray('.story__beat', sec);
  const fills = gsap.utils.toArray('.story__progress i', sec);
  gsap.set(beats.slice(1), { autoAlpha: 0, yPercent: 30 });
  gsap.set(fills, { scaleX: 0 });
  const tl = gsap.timeline({
    scrollTrigger: { trigger: sec, start: 'top top', end: `+=${beats.length * 90}%`, pin: true, scrub: 0.6 },
  });
  beats.forEach((b, i) => {
    tl.to(fills[i], { scaleX: 1, duration: 1, ease: 'none' }, i);
    if (!i) return;
    tl.to(beats[i - 1], { autoAlpha: 0, yPercent: -30, duration: 0.5 }, i)
      .to(b, { autoAlpha: 1, yPercent: 0, duration: 0.5 }, i + 0.2)
      .to(boxState, { turn: (Math.PI / 2) * i, duration: 0.7, ease: 'power2.inOut' }, i);
  });
  tl.to({}, { duration: 0.3 });
}

function dusPin(root) {
  const sec = root.querySelector('[data-pin="dus"]');
  const q = gsap.utils.selector(sec);
  const steps = q('.dus__step');
  const huds = q('.hud');
  gsap.set(huds, { autoAlpha: 0 });
  gsap.set(q('.hud__line'), { strokeDashoffset: 1 });
  const lit = (i) => tl.to(steps[i], { '--lit': 1, color: 'var(--v-text)', duration: 0.3 }, i);
  const dim = (i) => tl.to(steps[i], { color: 'var(--v-muted)', duration: 0.3 }, i + 1);
  const tl = gsap.timeline({
    scrollTrigger: { trigger: sec, start: 'top top', end: '+=260%', pin: true, scrub: 0.6 },
  });
  // 01 Pesamos: la caja baja a la báscula
  lit(0);
  tl.set(boxState, { lift: -70 }, 0.001).to(boxState, { lift: 0, duration: 0.6, ease: 'bounce.out', immediateRender: false }, 0.001)
    .to(q('.hud--weight'), { autoAlpha: 1, y: 0, duration: 0.4 }, 0.3);
  dim(0);
  // 02 Medimos: líneas de cota y fórmula
  lit(1);
  tl.to(q('.hud--dims'), { autoAlpha: 1, duration: 0.1 }, 1)
    .to(q('.hud__line'), { strokeDashoffset: 0, duration: 0.6, stagger: 0.15, ease: 'power2.inOut' }, 1)
    .to(q('.hud--len, .hud--hei'), { autoAlpha: 1, duration: 0.3 }, 1.4)
    .to(q('.hud--formula'), { autoAlpha: 1, duration: 0.4 }, 1.3)
    .to(q('.hud--weight'), { autoAlpha: 0.35, duration: 0.3 }, 1.3);
  dim(1);
  // 03 Reempacamos: se abre, gira y se vuelve a cerrar
  lit(2);
  tl.to(q('.hud--dims, .hud--len, .hud--hei, .hud--weight, .hud--formula'), { autoAlpha: 0, duration: 0.3 }, 2)
    .to(boxState, { open3: 0.75, duration: 0.35, ease: 'power2.out' }, 2)
    .to(boxState, { turn3: Math.PI, duration: 0.6, ease: 'power2.inOut' }, 2.15)
    .to(boxState, { open3: 0, duration: 0.35, ease: 'power2.in' }, 2.55);
  dim(2);
  // 04 Consolidamos: sello de «listo para viajar»
  lit(3);
  tl.fromTo(q('.hud--seal'), { autoAlpha: 0, scale: 1.3 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'back.out(2)' }, 3.1);
  tl.to({}, { duration: 0.6 });
}

function travHorizontal(root) {
  const sec = root.querySelector('[data-pin="trav"]');
  const q = gsap.utils.selector(sec);
  const track = q('.trav__track')[0];
  const num = q('.route__num')[0];
  const km = Number(num.textContent.replace(/\D/g, '')) || 0;
  const count = { v: 0 };
  const dist = () => track.scrollWidth - window.innerWidth;
  gsap.set(q('.route__fill'), { scaleX: 0 });
  gsap.set(q('.route__box'), { left: '0%' });
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: sec,
      start: 'top top',
      end: () => `+=${dist() + window.innerHeight}`,
      pin: true,
      scrub: 0.6,
      invalidateOnRefresh: true,
    },
  });
  // 1) La ruta se dibuja y la caja la recorre; los km cuentan
  tl.to(q('.route__fill'), { scaleX: 1, ease: 'none', duration: 1 }, 0)
    .to(q('.route__box'), { left: '100%', ease: 'none', duration: 1 }, 0)
    .to(boxState, { travel: Math.PI * 2, ease: 'none', duration: 1 }, 0)
    .to(count, { v: km, ease: 'none', duration: 1, onUpdate: () => (num.textContent = formatInt(Math.round(count.v))) }, 0)
    // 2) Avión y barco pasan en horizontal
    .to(track, { x: () => -dist(), ease: 'none', duration: 2 }, 1.1)
    .fromTo(q('.trav__media img'), { xPercent: 6 }, { xPercent: -6, ease: 'none', duration: 2 }, 1.1);
}

function venPin(root, { at = '62% 52%' } = {}) {
  const sec = root.querySelector('[data-pin="ven"]');
  const q = gsap.utils.selector(sec);
  gsap.set(q('.ven__copy > *'), { autoAlpha: 0, y: 40 });
  gsap.set(q('.ven__media'), { clipPath: `circle(0% at ${at})` });
  const tl = gsap.timeline({
    scrollTrigger: { trigger: sec, start: 'top top', end: '+=240%', pin: true, scrub: 0.6 },
  });
  // 1) La caja baja y aterriza en la oscuridad
  tl.set(boxState, { drop: -280 }, 0.001).to(boxState, { drop: 0, ease: 'bounce.out', duration: 0.7, immediateRender: false }, 0.001)
    // 2) Abre las solapas
    .to(boxState, { open: 1, ease: 'power2.out', duration: 0.4 }, 0.75)
    // 3) La foto se abre desde la caja y la caja 3D se funde en la caja real
    .to(q('.ven__media'), { clipPath: `circle(130% at ${at})`, ease: 'power2.in', duration: 0.9 }, 1.15)
    .to(q('.ven__box'), { scale: 0.001, ease: 'power2.in', duration: 0.4 }, 1.15)
    // 4) Entra el mensaje
    .to(q('.ven__copy > *'), { autoAlpha: 1, y: 0, stagger: 0.12, duration: 0.45 }, 1.85)
    .to({}, { duration: 0.4 });
}

/** Cierre: la caja vuelve a cerrarse al llegar a la llamada final. */
function finalClose(root) {
  const sec = root.querySelector('.scene--final');
  if (!sec) return;
  gsap.to(boxState, {
    open: 0,
    turn: '+=' + Math.PI / 2,
    duration: 1.2,
    ease: 'power2.inOut',
    scrollTrigger: { trigger: sec, start: 'top 70%', toggleActions: 'play none none reverse' },
  });
}

/**
 * Transiciones entre escenas: la escena que entra trae un corte diagonal del
 * color de la anterior (con una línea de luz) que se retrae al llegar, y la
 * escena que se va se oscurece. Solo transform y opacity.
 */
function sceneTransitions(root, { angle }) {
  const made = [];
  const bgOf = (el) => {
    for (let n = el; n; n = n.lastElementChild) {
      const c = getComputedStyle(n).backgroundColor;
      if (c && c !== 'transparent' && !c.endsWith(', 0)')) return c;
    }
    return getComputedStyle(root).backgroundColor;
  };
  gsap.utils.toArray('.scene', root).forEach((sec) => {
    if (sec.classList.contains('scene--hero')) return; // el hero termina cubierto por el iris
    const shade = document.createElement('div');
    shade.className = 'scene__shade';
    sec.append(shade);
    made.push(shade);
    gsap.fromTo(shade, { autoAlpha: 0 }, { autoAlpha: 0.6, ease: 'none', scrollTrigger: { trigger: sec, start: 'bottom 75%', end: 'bottom top', scrub: true } });

    if (sec.classList.contains('scene--hero') || sec.classList.contains('scene--story')) return;
    const prev = (sec.parentElement.classList.contains('pin-spacer') ? sec.parentElement : sec).previousElementSibling;
    if (!prev) return;
    const wedge = document.createElement('div');
    wedge.className = 'scene__wedge';
    wedge.style.setProperty('--wedge-bg', bgOf(prev.classList.contains('pin-spacer') ? prev.firstElementChild : prev));
    wedge.style.setProperty('--wedge-h', `${angle}vh`);
    wedge.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none"><line x1="0" y1="100" x2="100" y2="0" /></svg>';
    sec.append(wedge);
    made.push(wedge);
    gsap.fromTo(wedge, { scaleY: 1 }, { scaleY: 0, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top top', scrub: true } });
  });
  return () => made.forEach((el) => el.remove());
}

/** Arranca la coreografía; devuelve la función que la deshace. */
export function initSceneMotion(root, { heroDelay = 0 } = {}) {
  const mm = gsap.matchMedia();
  mm.add(MQ, (ctx) => {
    const { desktop, mobile, reduce } = ctx.conditions;
    if (reduce) {
      gsap.utils.toArray('[data-reveal], [data-split]', root).forEach((el) =>
        gsap.from(el, { autoAlpha: 0, duration: 0.6, scrollTrigger: { trigger: el, start: 'top 90%', once: true } }),
      );
      return;
    }
    // Cada escena se monta por separado: si una falla en algún navegador, las demás siguen
    const safe = (name, fn) => {
      try {
        return fn();
      } catch (err) {
        console.error(`[escena ${name}]`, err);
        return undefined;
      }
    };
    safe('títulos', () => splitHeadings(root, { hero: { delay: heroDelay } }));
    safe('revelados', () => reveals(root, { y: mobile ? 24 : 48 }));
    safe('hero', () => heroIntro(root, heroDelay));
    safe('entrada', () => heroScroll(root));
    safe('final', () => finalClose(root));
    // Las mismas escenas fijadas en escritorio y en móvil (con su propio layout: html.cine-m)
    const html = document.documentElement;
    html.classList.toggle('cine-m', Boolean(mobile));
    if (mobile) ScrollTrigger.refresh();
    safe('historia', () => storyPin(root));
    safe('düsseldorf', () => dusPin(root));
    safe('travesía', () => travHorizontal(root));
    safe('llegada', () => venPin(root, { at: desktop ? '62% 52%' : '50% 36%' }));
    const undoTransitions = safe('transiciones', () => sceneTransitions(root, { angle: desktop ? 34 : 14 })) || (() => {});
    return () => {
      undoTransitions();
      html.classList.remove('cine-m');
    };
  });
  return () => mm.revert();
}

/** Recalcula posiciones cuando cambia la altura de las secciones cargadas después. */
export function watchLayout(el) {
  let t;
  const ro = new ResizeObserver(() => {
    clearTimeout(t);
    t = setTimeout(() => ScrollTrigger.refresh(), 200);
  });
  ro.observe(el);
  return () => {
    clearTimeout(t);
    ro.disconnect();
  };
}
