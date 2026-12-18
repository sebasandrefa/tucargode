/**
 * Coreografía de las escenas con GSAP + ScrollTrigger + SplitText.
 * gsap.matchMedia() separa escritorio, móvil y «reducir movimiento»
 * (en este último solo hay fundidos, sin pin ni scrub).
 */
import { gsap, ScrollTrigger, SplitText, MQ } from '../lib/gsap';
import { boxState } from './box/boxState';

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

function heroScroll(root) {
  const hero = root.querySelector('.scene--hero');
  gsap
    .timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
    .to('.hero__copy', { yPercent: -18, autoAlpha: 0, ease: 'none' }, 0)
    .to('.hero__box', { yPercent: 25, scale: 0.85, ease: 'none' }, 0)
    .to(boxState, { spin: 1.1, rotX: 0.5, ease: 'none' }, 0);
}

function storyPin(root) {
  const sec = root.querySelector('[data-pin="story"]');
  const beats = gsap.utils.toArray('.story__beat', sec);
  gsap.set(beats.slice(1), { autoAlpha: 0, yPercent: 30 });
  const tl = gsap.timeline({
    scrollTrigger: { trigger: sec, start: 'top top', end: `+=${beats.length * 90}%`, pin: true, scrub: 0.6 },
  });
  beats.forEach((b, i) => {
    if (!i) return;
    tl.to(beats[i - 1], { autoAlpha: 0, yPercent: -30, duration: 0.5 }, i)
      .to(b, { autoAlpha: 1, yPercent: 0, duration: 0.5 }, i + 0.2)
      .to(boxState, { turn: (Math.PI / 2) * i, duration: 0.7, ease: 'power2.inOut' }, i);
  });
  tl.to({}, { duration: 0.6 });
}

function dusPin(root) {
  const sec = root.querySelector('[data-pin="dus"]');
  const steps = gsap.utils.toArray('.dus__step', sec);
  const tl = gsap.timeline({
    scrollTrigger: { trigger: sec, start: 'top top', end: '+=160%', pin: true, scrub: 0.6 },
  });
  steps.forEach((s, i) => tl.to(s, { '--lit': 1, color: 'var(--v-text)', duration: 0.6 }, i * 0.7));
  tl.to({}, { duration: 0.5 });
}

function travHorizontal(root) {
  const sec = root.querySelector('[data-pin="trav"]');
  const track = sec.querySelector('.trav__track');
  const dist = () => track.scrollWidth - window.innerWidth;
  gsap.to(track, {
    x: () => -dist(),
    ease: 'none',
    scrollTrigger: { trigger: sec, start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true },
  });
}

function venReveal(root) {
  const sec = root.querySelector('.scene--ven');
  gsap.fromTo(
    '.ven__reveal',
    { clipPath: 'circle(8% at 50% 50%)' },
    { clipPath: 'circle(75% at 50% 50%)', ease: 'none', scrollTrigger: { trigger: sec, start: 'top 80%', end: 'top top', scrub: true } },
  );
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
    splitHeadings(root, { hero: { delay: heroDelay } });
    reveals(root, { y: mobile ? 24 : 48 });
    heroScroll(root);
    venReveal(root);
    if (desktop) {
      storyPin(root);
      dusPin(root);
      travHorizontal(root);
    }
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
